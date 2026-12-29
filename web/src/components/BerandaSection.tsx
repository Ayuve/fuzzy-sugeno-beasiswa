"use client";

import React from "react";

interface Props {
  onGoPeringkat: () => void;
  onGoHitung: () => void;
  onGoDesain: () => void;
}

export default function BerandaSection({
  onGoPeringkat,
  onGoHitung,
  onGoDesain,
}: Props) {
  const scrollCaraKerja = () => {
    const el = document.getElementById("cara-kerja");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-20">
      {/* Hero Banner matching PDF Page 1 */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#10192b] px-7 py-12 sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #c88c42 0%, transparent 70%)" }}
        />
        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e4b472]">
              FUZZY SUGENO ORDE-0
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#f8f5ef] sm:text-5xl lg:text-[54px]">
              Beasiswa yang Tepat Sasaran
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#a8b3c7]">
              Bantu tim seleksi menyusun peringkat penerima beasiswa UKT dari IPK dan penghasilan orang tua.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoPeringkat}
                className="rounded-md bg-[#e4b472] px-5 py-2.5 text-xs font-bold text-[#0e1522] transition hover:bg-[#ecc287]"
              >
                Mulai Seleksi
              </button>
              <button
                type="button"
                onClick={scrollCaraKerja}
                className="rounded-md border border-[#e4b472]/50 bg-transparent px-5 py-2.5 text-xs font-semibold text-[#e4b472] transition hover:bg-[#e4b472]/10"
              >
                Lihat Cara Kerja
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#152035] shadow-2xl">
              <img
                src="/images/campus_hero.jpg"
                alt="Suasana kampus pada senja hari"
                className="h-64 w-full object-cover object-center sm:h-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mulai dari sini */}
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
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              Unggah data pendaftar, atur kuota, lalu lihat siapa yang lolos.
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
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              Masukkan IPK dan penghasilan untuk melihat skornya.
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
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              Fungsi keanggotaan, aturan, dan nilai keluaran.
            </p>
          </button>
        </div>
      </section>

      {/* Cara skor dihitung */}
      <section id="cara-kerja" className="scroll-mt-24 space-y-8 rounded-2xl bg-[#111929]/70 px-6 py-12 sm:px-10">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef]">
          Cara skor dihitung
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">01</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Fuzzifikasi</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              IPK dan penghasilan diubah menjadi derajat keanggotaan.
            </p>
          </div>
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">02</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Aturan</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              Aturan yang cocok diaktifkan sesuai derajatnya.
            </p>
          </div>
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">03</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Defuzzifikasi</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              Rata-rata terbobot menghasilkan skor akhir.
            </p>
          </div>
        </div>
      </section>

      {/* Empat langkah seleksi */}
      <section className="space-y-8">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef]">
          Empat langkah seleksi
        </h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">1</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Unduh template</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">Excel atau CSV.</p>
          </div>
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">2</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Isi data</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              ID, IPK, penghasilan (juta/bulan).
            </p>
          </div>
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">3</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Unggah</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">
              Data diperiksa sebelum dihitung.
            </p>
          </div>
          <div className="border-t border-white/15 pt-5">
            <span className="font-mono text-xs font-semibold text-[#e4b472]">4</span>
            <h3 className="mt-2 text-base font-bold text-[#f8f5ef]">Lihat peringkat</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94a1b8]">Unduh hasilnya.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
