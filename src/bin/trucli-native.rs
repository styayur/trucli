#[path = "../native.rs"]
mod native;

fn main() {
    if std::env::args().len() == 2 && std::env::args().nth(1).as_deref() == Some("--version") {
        println!("trucli-native {}", env!("CARGO_PKG_VERSION"));
        return;
    }
    if native::run().is_err() {
        eprintln!("Trucli native host rejected the session or request");
        std::process::exit(1);
    }
}
