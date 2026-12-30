// Embeds Bell at compile time, so the binary needs no files or network.
const BELL: &[u8] = include_bytes!("../../../dist/kivo-icons-0.1.0/png/rounded/24/bell.png");

fn main() {
    let bell = image::load_from_memory(BELL).expect("valid PNG").to_rgba8();
    println!("{}x{}", bell.width(), bell.height());
}
