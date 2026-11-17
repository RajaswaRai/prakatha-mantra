#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports -- skrip Node CommonJS */
/**
 * Audit warna Mantra (PROMPT §2 & §8.6).
 * Gagal (exit 1) bila menemukan di src/:
 *  1. kelas palet Tailwind mentah (bg-red-500, text-slate-700, bg-white, text-black, …)
 *  2. literal warna hex / rgb() / hsl() di komponen (token hanya boleh di src/styles)
 *  3. tombol yang memakai action-accent (marun hanya penanda, bukan tombol)
 * Berkas arsip/tidak dipakai (src/legacy, src/components/{my,dashboard,auth}, src/mock) dan file token dikecualikan.
 * Pemakaian: node scripts/audit-warna.js
 */
const fs = require("fs");
const path = require("path");

const AKAR = path.join(__dirname, "..", "src");
const DIKECUALIKAN = [
  "legacy",
  "styles",
  path.join("components", "my"),
  path.join("components", "dashboard"),
  path.join("components", "auth"),
  "mock",
  "db",
];
const EKSTENSI = new Set([".ts", ".tsx", ".js", ".jsx", ".css"]);

const PALET =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PREFIKS = "bg|text|border|ring|outline|fill|stroke|from|via|to|divide|placeholder|decoration|caret|accent|shadow";
const RE_PALET = new RegExp(`(?<![\\w-])(?:[a-z0-9-]+:)*(?:${PREFIKS})-(?:(?:${PALET})-\\d{2,3}|white|black)(?:\\/\\d+)?(?![\\w-])`, "g");
const RE_HEX = /(?<![\w&])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![\w-])/g;
const RE_FUNGSI = /\b(?:rgba?|hsla?|oklch)\(\s*\d/g;
const RE_TOMBOL_AKSEN = /(button|Button|kelasTombol|tombol)[^\n]*action-accent|action-accent[^\n]*(button|Button|kelasTombol)/;

function telusuri(dir, hasil = []) {
  for (const nama of fs.readdirSync(dir)) {
    const p = path.join(dir, nama);
    const rel = path.relative(AKAR, p);
    if (DIKECUALIKAN.some((d) => rel === d || rel.startsWith(d + path.sep))) continue;
    const st = fs.statSync(p);
    if (st.isDirectory()) telusuri(p, hasil);
    else if (EKSTENSI.has(path.extname(nama))) hasil.push(p);
  }
  return hasil;
}

const temuan = [];
for (const berkas of telusuri(AKAR)) {
  const baris = fs.readFileSync(berkas, "utf8").split(/\r?\n/);
  baris.forEach((isi, i) => {
    const lokasi = `${path.relative(path.join(AKAR, ".."), berkas)}:${i + 1}`;
    if (/audit-warna:\s*abaikan/.test(isi)) return;
    for (const m of isi.matchAll(RE_PALET)) temuan.push(`${lokasi}  palet mentah: ${m[0]}`);
    // Abaikan hash URL/anchor (#konten-utama) — RE_HEX sudah menolak huruf non-hex setelahnya.
    for (const m of isi.matchAll(RE_HEX)) {
      if (/href=|id=|#konten/.test(isi.slice(Math.max(0, m.index - 8), m.index + 1))) continue;
      temuan.push(`${lokasi}  literal hex: ${m[0]}`);
    }
    for (const m of isi.matchAll(RE_FUNGSI)) temuan.push(`${lokasi}  literal warna: ${m[0]}`);
    if (RE_TOMBOL_AKSEN.test(isi)) temuan.push(`${lokasi}  tombol memakai action-accent (marun hanya penanda)`);
  });
}

if (temuan.length) {
  console.error(`Audit warna GAGAL — ${temuan.length} temuan:\n` + temuan.map((t) => "  " + t).join("\n"));
  process.exit(1);
}
console.log("Audit warna lulus: tidak ada palet mentah, literal warna, atau tombol marun di src/.");
