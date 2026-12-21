use anyhow::{Context, Result, ensure};
use serde::Deserialize;
use serde_json::{Value, json};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

const REQUEST_LIMIT: usize = 4096;
const OUTPUT_LIMIT: usize = 65536;

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct Config {
    schema_version: u32,
    script_path: PathBuf,
    allowed_origins: Vec<String>,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct Request {
    schema_version: u32,
    #[serde(rename = "type")]
    kind: String,
}
fn origin_valid(origin: &str) -> bool {
    origin
        .strip_prefix("chrome-extension://")
        .and_then(|s| s.strip_suffix('/'))
        .is_some_and(|id| id.len() == 32 && id.bytes().all(|b| (b'a'..=b'p').contains(&b)))
}
fn read_frame(reader: &mut impl Read) -> Result<Option<Vec<u8>>> {
    let mut prefix = [0; 4];
    if reader.read(&mut prefix[..1])? == 0 {
        return Ok(None);
    }
    reader.read_exact(&mut prefix[1..])?;
    let size = u32::from_le_bytes(prefix) as usize;
    ensure!(size > 0 && size <= REQUEST_LIMIT, "Invalid message size");
    let mut bytes = vec![0; size];
    reader.read_exact(&mut bytes)?;
    Ok(Some(bytes))
}
fn validate_request(bytes: &[u8]) -> Result<()> {
    let request: Request = serde_json::from_slice(bytes)?;
    ensure!(
        request.schema_version == 1 && request.kind == "status",
        "Unsupported request"
    );
    Ok(())
}
fn unknown(reason: &str) -> Value {
    json!({"schemaVersion":1,"provider":"wutnet","state":"unknown","trustedNetwork":null,"observedAt":null,"reasonCode":reason})
}
fn summarize(raw: &[u8], exit_code: Option<i32>) -> Value {
    let Ok(raw) = serde_json::from_slice::<Value>(raw) else {
        return unknown("invalid_json");
    };
    if raw["exitCode"].as_i64() != exit_code.map(i64::from) {
        return unknown("invalid_exit_code");
    }
    let (state, trusted, reason) = match (raw["state"].as_str(), exit_code) {
        (Some("Online"), Some(0)) => ("online", Value::Null, "internet_probe_only"),
        (Some("AuthenticationRequired"), Some(10)) if raw["portalVerified"] == true => (
            "offline",
            raw["networkTrusted"]
                .as_bool()
                .map(Value::Bool)
                .unwrap_or(Value::Null),
            "authentication_required",
        ),
        (Some("WhutAccountOnlineButInternetUnavailable"), Some(40))
            if raw["portalVerified"] == true =>
        {
            (
                "offline",
                raw["networkTrusted"]
                    .as_bool()
                    .map(Value::Bool)
                    .unwrap_or(Value::Null),
                "internet_unavailable",
            )
        }
        _ => return unknown("unsupported_provider_state"),
    };
    let seconds = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    // RFC 3339 is generated from UTC epoch days without locale-dependent native APIs.
    let days = (seconds / 86400) as i64 + 719468;
    let era = days / 146097;
    let doe = days - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let mut year = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let month = mp + if mp < 10 { 3 } else { -9 };
    year += i64::from(month <= 2);
    let observed = format!(
        "{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}Z",
        seconds / 3600 % 24,
        seconds / 60 % 60,
        seconds % 60
    );
    json!({"schemaVersion":1,"provider":"wutnet","state":state,"trustedNetwork":trusted,"observedAt":observed,"reasonCode":reason})
}
fn query(script: &Path) -> Result<Value> {
    ensure!(
        script.is_absolute()
            && script.is_file()
            && script
                .extension()
                .is_some_and(|s| s.eq_ignore_ascii_case("ps1")),
        "Invalid configured script"
    );
    let root = std::env::var_os("SystemRoot").context("Windows required")?;
    let exe = PathBuf::from(root).join("System32/WindowsPowerShell/v1.0/powershell.exe");
    let mut command = Command::new(exe);
    command
        .args(["-NoLogo", "-NoProfile", "-NonInteractive", "-File"])
        .arg(script)
        .args(["status", "-Json"])
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    let mut child = command.spawn()?;
    let stdout = child.stdout.take().context("Missing output")?;
    let (sender, receiver) = std::sync::mpsc::channel();
    std::thread::spawn(move || {
        let mut bytes = Vec::new();
        let result = stdout
            .take((OUTPUT_LIMIT + 1) as u64)
            .read_to_end(&mut bytes)
            .map(|_| bytes);
        let _ = sender.send(result);
    });
    let deadline = Instant::now() + Duration::from_secs(45);
    let code = loop {
        if let Some(status) = child.try_wait()? {
            break status.code();
        }
        if Instant::now() >= deadline {
            child.kill()?;
            child.wait()?;
            return Ok(unknown("query_timeout"));
        }
        std::thread::sleep(Duration::from_millis(25));
    };
    let bytes = match receiver.recv_timeout(deadline.saturating_duration_since(Instant::now())) {
        Ok(bytes) => bytes?,
        Err(std::sync::mpsc::RecvTimeoutError::Timeout) => return Ok(unknown("query_timeout")),
        Err(error) => return Err(error.into()),
    };
    if bytes.len() > OUTPUT_LIMIT {
        return Ok(unknown("output_too_large"));
    }
    Ok(summarize(&bytes, code))
}
pub fn run() -> Result<()> {
    let config_path = std::env::current_exe()?.with_file_name("native-config.json");
    ensure!(
        std::fs::metadata(&config_path)?.len() <= OUTPUT_LIMIT as u64,
        "Oversized config"
    );
    let config: Config = serde_json::from_slice(&std::fs::read(config_path)?)?;
    ensure!(
        config.schema_version == 1
            && !config.allowed_origins.is_empty()
            && config.allowed_origins.iter().all(|s| origin_valid(s)),
        "Invalid config"
    );
    let origin = std::env::args()
        .nth(1)
        .context("Missing extension origin")?;
    ensure!(
        origin_valid(&origin) && config.allowed_origins.contains(&origin),
        "Origin rejected"
    );
    let mut input = std::io::stdin().lock();
    let mut output = std::io::stdout().lock();
    while let Some(bytes) = read_frame(&mut input)? {
        validate_request(&bytes)?;
        let result = query(&config.script_path).unwrap_or_else(|_| unknown("query_failed"));
        let bytes = serde_json::to_vec(&result)?;
        output.write_all(&(bytes.len() as u32).to_le_bytes())?;
        output.write_all(&bytes)?;
        output.flush()?;
    }
    Ok(())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn frames_are_bounded_and_complete() {
        assert!(read_frame(&mut &5000u32.to_le_bytes()[..]).is_err());
        assert!(read_frame(&mut &[2u8, 0, 0, 0, b'{'][..]).is_err());
        assert!(read_frame(&mut &[1u8][..]).is_err());
        assert!(read_frame(&mut &[][..]).unwrap().is_none());
        assert_eq!(
            read_frame(&mut &[2u8, 0, 0, 0, b'{', b'}'][..])
                .unwrap()
                .unwrap(),
            b"{}"
        );
    }
    #[test]
    fn malicious_requests_and_origins_fail_closed() {
        for request in [
            r#"{"schemaVersion":1,"type":"exec","command":"whoami"}"#,
            r#"{"schemaVersion":1,"type":"status","scriptPath":"evil.ps1"}"#,
            r#"{"schemaVersion":2,"type":"status"}"#,
            r#"{"schemaVersion":1,"type":"status","type":"exec"}"#,
            "invalid",
        ] {
            assert!(validate_request(request.as_bytes()).is_err());
        }
        assert!(validate_request(br#"{"schemaVersion":1,"type":"status"}"#).is_ok());
        assert!(origin_valid(
            "chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/"
        ));
        for origin in [
            "https://example.invalid/",
            "chrome-extension://*/",
            "chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/evil",
        ] {
            assert!(!origin_valid(origin));
        }
    }
    #[test]
    fn provider_redaction_and_unknown_trust() {
        let raw = br#"{"state":"Online","exitCode":0,"networkTrusted":true,"password":"SECRET","ip":"192.0.2.1","csrf":"SECRET"}"#;
        let result = summarize(raw, Some(0));
        assert_eq!(result["state"], "online");
        assert!(result["trustedNetwork"].is_null());
        assert!(!result.to_string().contains("SECRET"));
        assert!(!result.to_string().contains("192.0.2"));
        assert_eq!(summarize(raw, Some(1))["state"], "unknown");
        assert_eq!(summarize(b"not json", Some(0))["state"], "unknown");
        let known = summarize(br#"{"state":"AuthenticationRequired","exitCode":10,"portalVerified":true,"networkTrusted":false}"#,Some(10));
        assert_eq!(known["state"], "offline");
        assert_eq!(known["trustedNetwork"], false);
    }
}
