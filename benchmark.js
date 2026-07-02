const snarkjs = require("snarkjs");
const fs = require("fs");
const readline = require("readline");

// Setup pembaca input dari terminal (CLI)
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function prosesValidasiVoting(usiaInput) {
    const age = parseInt(usiaInput);
    if (isNaN(age)) {
        console.log("\n❌ [ERROR] Masukan harus berupa angka!");
        process.exit(1);
    }

    console.log(`\n⏳ [1/4] Menyimpan data usia rahasia (${age} tahun) ke input.json lokal...`);
    const inputData = { "age": age, "limit": 17 };
    fs.writeFileSync("input.json", JSON.stringify(inputData, null, 4));

    try {
        console.log("⏳ [2/4] Menghitung saksi matematika (Witness Calculation)...");
        // Memanggil skrip generator witness yang sudah Anda buat di langkah sebelumnya
        const { execSync } = require('child_process');
        execSync("node age_check_js/generate_witness.js age_check_js/age_check.wasm input.json witness.wtns");

        console.log("⏳ [3/4] Melahirkan bukti enkripsi ZKP (Generating proof.json)...");
        const { proof, publicSignals } = await snarkjs.groth16.prove("age_check_final.zkey", "witness.wtns");
        
        console.log("⏳ [4/4] Menguji bukti di Gerbang Verifikator Pemilu...");
        const vKey = JSON.parse(fs.readFileSync("verification_key.json"));
        const isValid = await snarkjs.groth16.verify(vKey, publicSignals, proof);

        console.log("\n=====================================================");
        console.log("========= HASIL VALIDASI GERBANG VOTING DIGITAL =======");
        console.log("=====================================================");
        
        if (isValid && publicSignals[0] === "1") {
            console.log("🟢 STATUS           : VALID (OK!)");
            console.log("🟢 KEPUTUSAN        : AKSES DITERIMA!");
            console.log("📝 NOTIFIKASI       : Anda terbukti secara sah ≥ 17 tahun.");
            console.log("                      Silakan masuk ke bilik suara digital!");
        } else {
            console.log("🔴 STATUS           : TIDAK VALID");
            console.log("🔴 KEPUTUSAN        : AKSES DITOLAK!");
            console.log("📝 NOTIFIKASI       : Anda tidak memenuhi syarat minimum usia.");
            console.log("                      Sistem memblokir hak suara Anda!");
        }
        console.log("=====================================================\n");

    } catch (error) {
        console.log("\n=====================================================");
        console.log("🔴 STATUS           : TIDAK VALID / CURANG DETECTED");
        console.log("🔴 KEPUTUSAN        : AKSES DITOLAK KERAS!");
        console.log("📝 NOTIFIKASI       : Sirkuit mendeteksi manipulasi data!");
        console.log("                      Input usia melanggar konstrain matematika.");
        console.log("=====================================================\n");
    }
    process.exit(0);
}

// Menjalankan CLI Prompt
console.log("=====================================================");
console.log("      SELAMAT DATANG DI SISTEM AMAN VOTING DIGITAL   ");
        console.log("        (BERBASIS KRIPTOGRAFI GROTH16 ZK-SNARK)      ");
console.log("=====================================================");
rl.question("👉 Masukkan Usia Anda Saat Ini: ", (jawaban) => {
    prosesValidasiVoting(jawaban);
});