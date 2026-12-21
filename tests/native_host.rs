use std::io::Write;
use std::process::{Command, Stdio};

#[test]
fn isolated_native_host_protocol_and_redaction() {
    if !cfg!(windows) {
        return;
    }
    let directory = std::env::temp_dir().join(format!(
        "trucli-native-test-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ));
    std::fs::create_dir(&directory).unwrap();
    let executable = directory.join("trucli-native.exe");
    std::fs::copy(env!("CARGO_BIN_EXE_trucli-native"), &executable).unwrap();
    let script = directory.join("fixture.ps1");
    std::fs::write(&script, "param([string]$Command,[switch]$Json)\nif ($Command -ne 'status' -or -not $Json) { exit 99 }\n[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)\n[Console]::WriteLine('{\"state\":\"Online\",\"exitCode\":0,\"ip\":\"192.0.2.1\",\"password\":\"SECRET\"}')\nexit 0\n").unwrap();
    let origin = "chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/";
    std::fs::write(
        directory.join("native-config.json"),
        serde_json::to_vec(
            &serde_json::json!({"schemaVersion":1,"scriptPath":script,"allowedOrigins":[origin]}),
        )
        .unwrap(),
    )
    .unwrap();
    let request = br#"{"schemaVersion":1,"type":"status"}"#;
    let mut child = Command::new(&executable)
        .arg(origin)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .unwrap();
    let mut input = child.stdin.take().unwrap();
    for _ in 0..2 {
        input
            .write_all(&(request.len() as u32).to_le_bytes())
            .unwrap();
        input.write_all(request).unwrap();
    }
    drop(input);
    let result = child.wait_with_output().unwrap();
    assert!(
        result.status.success(),
        "{}",
        String::from_utf8_lossy(&result.stderr)
    );
    let mut remaining = result.stdout.as_slice();
    for _ in 0..2 {
        let length = u32::from_le_bytes(remaining[..4].try_into().unwrap()) as usize;
        let raw = &remaining[4..4 + length];
        let value: serde_json::Value = serde_json::from_slice(raw).unwrap();
        assert_eq!(value["state"], "online");
        assert!(value["trustedNetwork"].is_null());
        assert!(!String::from_utf8_lossy(raw).contains("SECRET"));
        assert!(!String::from_utf8_lossy(raw).contains("192.0.2.1"));
        remaining = &remaining[4 + length..];
    }
    assert!(remaining.is_empty());
    assert!(
        !Command::new(&executable)
            .arg("chrome-extension://bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb/")
            .stdin(Stdio::null())
            .output()
            .unwrap()
            .status
            .success()
    );
    let mut child = Command::new(&executable)
        .arg(origin)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .unwrap();
    child
        .stdin
        .take()
        .unwrap()
        .write_all(&5000u32.to_le_bytes())
        .unwrap();
    let rejected = child.wait_with_output().unwrap();
    assert!(!rejected.status.success());
    assert!(rejected.stdout.is_empty());
    std::fs::remove_dir_all(directory).unwrap();
}
