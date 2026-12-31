"use client";

import React, { useState } from "react";
import { PARAM_IPK, hitungKeanggotaan, type KategoriFuzzy } from "@/lib/fuzzySugeno";

interface Props {
  onGoPeringkat: () => void;
  onGoHitung: () => void;
  onGoDesain: () => void;
}

interface ContohKasus {
  id: string;
  ipk: number;
  penghasilan: number;
  batasKaku: string;
  hasilFuzzy: string;
  keterangan: string;
}

const CONTOH_KASUS: Record<"M37" | "M48", ContohKasus> = {
  M37: {
    id: "M37",
    ipk: 3.22,
    penghasilan: 1.7,
    batasKaku: "Gugur (kurang 0,28 dari syarat IPK >= 3,50)",
    hasilFuzzy: "Skor 80,0 (Layak Tinggi) · Lolos Peringkat #8",
    keterangan:
      "IPK M37 memang tergolong sedang, tetapi penghasilan orang tuanya sangat rendah (Rp 1,7 juta/bulan), sehingga tetap diprioritaskan.",
  },
  M48: {
    id: "M48",
    ipk: 3.99,
    penghasilan: 11.6,
    batasKaku: "Lolos (IPK tertinggi di data pendaftar)",
    hasilFuzzy: "Skor 46,9 (Dipertimbangkan) · Tidak Masuk Top 10",
    keterangan:
      "Meskipun IPK hampir sempurna, keluarganya tergolong mampu (Rp 11,6 juta/bulan), sehingga kuota diberikan kepada yang lebih membutuhkan.",
  },
};

const CATS: KategoriFuzzy[] = ["Rendah", "Sedang", "Tinggi"];
const COLORS: Record<KategoriFuzzy, string> = {
  Rendah: "#5ec2a6",
  Sedang: "#e4b472",
  Tinggi: "#6ca0dc",
};

function HeroComparisonCurve({ activeId }: { activeId: "M37" | "M48" }) {
  const kasus = CONTOH_KASUS[activeId];
  const W = 460;
  const H = 205;
  const padL = 38;
  const padR = 16;
  const padT = 24;
  const padB = 34;
  const cw = W - padL - padR;
  const ch = H - padT - padB;
  const xMin = 2.5;
  const xMax = 4.0;

  const mapX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * cw;
  const mapY = (y: number) => padT + (1 - y) * ch;

  const mus = hitungKeanggotaan(kasus.ipk, PARAM_IPK);
  const mx = mapX(kasus.ipk);
  const cutX = mapX(3.5);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full max-w-full" role="img" aria-label="Perbandingan Penilaian IPK Fuzzy dan Aturan Kaku">
      {[0, 0.5, 1].map((yv) => (
        <g key={yv}>
          <line
            x1={padL}
            y1={mapY(yv)}
            x2={W - padR}
            y2={mapY(yv)}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="3 3"
          />
          <text
            x={padL - 7}
            y={mapY(yv) + 3.5}
            textAnchor="end"
            fontSize="9.5"
            fill="#7e8ba3"
            className="font-mono"
          >
            {yv.toFixed(1)}
          </text>
        </g>
      ))}

      {[2.5, 3.0, 3.5, 4.0].map((xv) => (
        <g key={xv}>
          <line x1={mapX(xv)} y1={padT} x2={mapX(xv)} y2={H - padB} stroke="rgba(255,255,255,0.05)" />
          <text
            x={mapX(xv)}
            y={H - padB + 14}
            textAnchor="middle"
            fontSize="9.5"
            fill="#7e8ba3"
            className="font-mono"
          >
            {xv.toFixed(1)}
          </text>
        </g>
      ))}

      <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.2)" />
      <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="rgba(255,255,255,0.2)" />

      {/* Crisp cut-off line IPK = 3.50 */}
      <line
        x1={cutX}
        y1={padT}
        x2={cutX}
        y2={H - padB}
        stroke="rgba(224,122,103,0.45)"
        strokeWidth={1.3}
        strokeDasharray="4 4"
      />
      <text x={cutX + 4} y={padT + 10} fontSize="8.5" fill="#e07a67" className="font-mono">
        Syarat kaku 3.50
      </text>

      {CATS.map((cat) => {
        const pts: string[] = [];
        for (let i = 0; i <= 140; i++) {
          const x = xMin + (i / 140) * (xMax - xMin);
          const mu = hitungKeanggotaan(x, PARAM_IPK)[cat];
          pts.push(`${mapX(x).toFixed(1)},${mapY(mu).toFixed(1)}`);
        }
        return (
          <polyline
            key={cat}
            fill="none"
            stroke={COLORS[cat]}
            strokeWidth={2.3}
            points={pts.join(" ")}
          />
        );
      })}

      {/* Marker kandidat aktif */}
      <line
        x1={mx}
        y1={padT}
        x2={mx}
        y2={H - padB}
        stroke="#f8f5ef"
        strokeWidth={1.6}
        strokeDasharray="3 3"
      />
      {CATS.map((cat) =>
        mus[cat] > 0 ? (
          <circle
            key={cat}
            cx={mx}
            cy={mapY(mus[cat])}
            r={4}
            fill={COLORS[cat]}
            stroke="#0e1626"
            strokeWidth={1.5}
          />
        ) : null
      )}

      {/* Legend */}
      {CATS.map((cat, idx) => {
        const lx = W - padR - 178 + idx * 58;
        return (
          <g key={cat}>
            <line x1={lx} y1={padT - 12} x2={lx + 11} y2={padT - 12} stroke={COLORS[cat]} strokeWidth={2.3} />
            <text x={lx + 15} y={padT - 8.5} fontSize="9.5" fill="#cbd5e1" fontWeight={600}>
              {cat}
            </text>
          </g>
        );
      })}

      <text x={padL + cw / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#8e9bb0">
        Nilai IPK Mahasiswa (2.50 – 4.00)
      </text>
    </svg>
  );
}

export default function BerandaSection({
  onGoPeringkat,
  onGoHitung,
  onGoDesain,
}: Props) {
  const [contohId, setContohId] = useState<"M37" | "M48">("M37");
  const kasus = CONTOH_KASUS[contohId];

  const scrollCaraKerja = () => {
    const el = document.getElementById("cara-kerja");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-20">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e1626] px-6 py-10 sm:px-10 sm:py-14">
        <div
          className="pointer-events-none absolute -left-20 -top-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #c88c42 0%, transparent 70%)" }}
        />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="min-w-0 lg:col-span-6">
            <span className="inline-block rounded-full border border-[#e4b472]/30 bg-[#e4b472]/10 px-3.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#e4b472]">
              SISTEM SELEKSI BEASISWA · FUZZY SUGENO ORDE-0
            </span>

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#f8f5ef] sm:text-5xl lg:text-[52px]">
              Fair Scholarship, Brighter Future
            </h1>

            <p className="mt-4 max-w-lg text-justify text-sm leading-relaxed text-[#a8b3c7]">
              Membantu panitia menyusun peringkat penerima beasiswa UKT secara adil dari nilai IPK
              dan penghasilan orang tua, tanpa langsung menggugurkan mahasiswa hanya karena selisih
              angka yang tipis.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollCaraKerja}
                className="rounded-lg bg-[#e4b472] px-5 py-2.5 text-xs font-bold text-[#0e1522] transition hover:bg-[#ecc287]"
              >
                Pelajari Cara Kerja ↓
              </button>
              <button
                type="button"
                onClick={onGoHitung}
                className="rounded-lg border border-white/20 bg-[#152035] px-5 py-2.5 text-xs font-semibold text-[#f8f5ef] transition hover:border-[#e4b472]/60"
              >
                Simulasi Skor
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-[#94a1b8]">
              <span>• 9 Aturan Penilaian</span>
              <span>• Adil &amp; Terukur</span>
              <span>• Bisa Dicek Alasannya</span>
            </div>
          </div>

          {/* Right Hero Card: Komparasi Nilai Fuzzy vs Konvensional */}
          <div className="min-w-0 lg:col-span-6">
            <div className="rounded-xl border border-white/10 bg-[#131d30] p-5 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#f8f5ef]">
                    Perbandingan: Fuzzy vs. Aturan Kaku
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#8e9bb0]">
                    Contoh nyata dari 50 pendaftar asli (beasiswa_ukt.xlsx)
                  </p>
                </div>

                <div className="inline-flex rounded-md border border-white/10 bg-[#0d1422] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setContohId("M37")}
                    className={`rounded px-2.5 py-1 font-mono font-semibold transition ${
                      contohId === "M37"
                        ? "bg-[#e4b472] text-[#0e1522]"
                        : "text-[#8e9bb0] hover:text-[#f8f5ef]"
                    }`}
                  >
                    M37 (3.22)
                  </button>
                  <button
                    type="button"
                    onClick={() => setContohId("M48")}
                    className={`rounded px-2.5 py-1 font-mono font-semibold transition ${
                      contohId === "M48"
                        ? "bg-[#e4b472] text-[#0e1522]"
                        : "text-[#8e9bb0] hover:text-[#f8f5ef]"
                    }`}
                  >
                    M48 (3.99)
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <HeroComparisonCurve activeId={contohId} />
              </div>

              <div className="mt-3 rounded-lg border border-white/10 bg-[#0d1523] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <span className="font-bold text-[#f8f5ef]">
                    Kandidat {kasus.id} (IPK {kasus.ipk.toFixed(2)})
                  </span>
                  <span className="font-mono text-[11px] text-[#e4b472]">
                    Penghasilan Rp {kasus.penghasilan} jt/bln
                  </span>
                </div>
                <div className="mt-2.5 space-y-1 text-[11.5px] leading-relaxed text-[#a8b3c7]">
                  <div>
                    <span className="text-[#e07a67]">• Jika pakai aturan kaku:</span>{" "}
                    <strong className="text-[#dce3ee]">{kasus.batasKaku}</strong>
                  </div>
                  <div>
                    <span className="text-[#5ec2a6]">• Dengan Fuzzy Sugeno:</span>{" "}
                    <strong className="text-[#e4b472]">{kasus.hasilFuzzy}</strong>
                  </div>
                  <div className="pt-0.5 text-[#8e9bb0]">• {kasus.keterangan}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Mengapa Menggunakan Logika Fuzzy? */}
      <section id="tentang-fuzzy" className="scroll-mt-24 space-y-7">
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef]">
            Mengapa Menggunakan Logika Fuzzy?
          </h2>
          <p className="mt-2 text-xs text-[#94a1b8] sm:text-sm">
            Agar penilaian tidak kaku hitam-putih dan tetap adil bagi mahasiswa yang benar-benar membutuhkan.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
            <span className="inline-block rounded border border-[#e4b472]/30 bg-[#e4b472]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#e4b472]">
              Adil di Batas Nilai
            </span>
            <h3 className="mt-3 text-base font-bold text-[#f8f5ef]">
              Tidak Kaku pada Selisih Angka Tipis
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Jika memakai syarat kaku IPK minimal 3,50, mahasiswa seperti M37 (IPK 3,22) langsung gugur.
              Dengan Fuzzy, ia tetap lolos di Peringkat #8 karena penghasilan orang tuanya sangat rendah (Rp 1,7 juta/bulan).
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
            <span className="inline-block rounded border border-[#e4b472]/30 bg-[#e4b472]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#e4b472]">
              Dua Kriteria
            </span>
            <h3 className="mt-3 text-base font-bold text-[#f8f5ef]">
              Menimbang Akademik &amp; Ekonomi Sekaligus
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Keputusan tidak hanya melihat IPK tinggi atau penghasilan kecil saja, melainkan
              menggabungkan keduanya secara seimbang agar beasiswa tepat sasaran.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
            <span className="inline-block rounded border border-[#e4b472]/30 bg-[#e4b472]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#e4b472]">
              Mudah Dicek
            </span>
            <h3 className="mt-3 text-base font-bold text-[#f8f5ef]">
              Alasan Skor Bisa Dijelaskan
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Setiap skor punya rincian hitungannya (dari 9 aturan penilaian yang jelas hingga rata-rata
              terbobot) serta keterangan kategori kelayakannya, bukan angka tebakan yang muncul tiba-tiba.
            </p>
          </div>
        </div>
      </section>

      {/* Section: Tahapan Perhitungan Fuzzy Sugeno Orde-0 */}
      <section
        id="cara-kerja"
        className="scroll-mt-24 space-y-7 rounded-2xl border border-white/10 bg-[#101829] px-6 py-10 sm:px-9"
      >
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef]">
            Tahapan Perhitungan Fuzzy Sugeno Orde-0
          </h2>
          <p className="mt-2 text-xs text-[#94a1b8] sm:text-sm">
            Tiga langkah sederhana bagaimana angka IPK dan penghasilan diubah menjadi skor kelayakan (skala 10–95).
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#141f33] p-6">
            <span className="inline-block rounded bg-[#e4b472]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#e4b472]">
              01
            </span>
            <h3 className="mt-4 text-base font-bold text-[#f8f5ef]">
              Nilai Jadi Kategori (Fuzzifikasi)
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Angka IPK dan penghasilan orang tua diterjemahkan ke tingkat kedekatan (skala 0 sampai 1)
              pada tiga kelompok: <strong>Rendah</strong>, <strong>Sedang</strong>, dan <strong>Tinggi</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#141f33] p-6">
            <span className="inline-block rounded bg-[#e4b472]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#e4b472]">
              02
            </span>
            <h3 className="mt-4 text-base font-bold text-[#f8f5ef]">
              Cocokkan Aturan (Inferensi)
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Sistem mengecek 9 aturan <strong>IF–THEN</strong> dengan mengambil nilai terkecil
              (<span className="font-mono text-[#dce3ee]">min</span>) dari pasangan kategori IPK dan
              penghasilan yang sesuai.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#141f33] p-6">
            <span className="inline-block rounded bg-[#e4b472]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#e4b472]">
              03
            </span>
            <h3 className="mt-4 text-base font-bold text-[#f8f5ef]">
              Hitung Skor Akhir (Defuzzifikasi)
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Semua aturan yang cocok digabungkan dengan rata-rata terbobot (
              <span className="font-mono text-[#dce3ee]">&Sigma;(&alpha;ᵢ &middot; zᵢ) / &Sigma;&alpha;ᵢ</span>
              ) menjadi satu skor akhir kelayakan yang ringkas dan mudah dibaca untuk menentukan peringkat.
            </p>
          </div>
        </div>
      </section>

      {/* Shortcut ke Fitur Utama */}
      <section className="space-y-8">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef]">
          Mulai dari sini
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          <button
            type="button"
            onClick={onGoPeringkat}
            className="group border-t border-white/15 pt-5 text-left transition hover:border-[#e4b472]"
          >
            <h3 className="text-base font-bold text-[#f8f5ef] transition group-hover:text-[#e4b472]">
              Peringkat Terbaik
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Lihat 10 penerima terpilih dari 50 data bawaan atau unggah file data baru.
            </p>
          </button>

          <button
            type="button"
            onClick={onGoHitung}
            className="group border-t border-white/15 pt-5 text-left transition hover:border-[#e4b472]"
          >
            <h3 className="text-base font-bold text-[#f8f5ef] transition group-hover:text-[#e4b472]">
              Hitung Satu Kandidat
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Coba masukkan IPK dan penghasilan untuk melihat langkah hitung dan skornya secara langsung.
            </p>
          </button>

          <button
            type="button"
            onClick={onGoDesain}
            className="group border-t border-white/15 pt-5 text-left transition hover:border-[#e4b472]"
          >
            <h3 className="text-base font-bold text-[#f8f5ef] transition group-hover:text-[#e4b472]">
              Desain Sistem
            </h3>
            <p className="mt-2 text-justify text-xs leading-relaxed text-[#94a1b8]">
              Lihat 3 grafik batas nilai (IPK, penghasilan, skor) serta daftar lengkap 9 aturannya.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
}
