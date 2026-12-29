"use client";

import React from "react";
import {
  KUARTIL_DATASET,
  PARAM_IPK,
  PARAM_PENGHASILAN,
  RULE_BASE,
} from "@/lib/fuzzySugeno";
import { InputMembershipChart, SingletonOutputChart } from "./MembershipChartSvg";

export default function DesainSistemSection() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef] sm:text-4xl">
          Desain Sistem Fuzzy Sugeno Orde-0
        </h1>
        <p className="mt-2 text-xs text-[#94a1b8] sm:text-sm">
          Fungsi keanggotaan input–output, matriks 9 aturan IF–THEN, dan dasar statistik kuartil 50 data.
        </p>
      </div>

      {/* 3 Grafik Fungsi Keanggotaan matching buat_grafik() di fuzzy_beasiswa.py */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#121c2d] p-5">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#e4b472]">
            Input 1: IPK
          </h2>
          <InputMembershipChart
            param={PARAM_IPK}
            xMin={2.5}
            xMax={4.0}
            xLabel="IPK"
            height={230}
          />
          <p className="mt-2 text-[11px] leading-relaxed text-[#94a1b8]">
            Rendah: bahu kiri (2.75, 3.15) · Sedang: segitiga (2.85, 3.30, 3.80) · Tinggi: bahu kanan (3.45, 3.92)
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121c2d] p-5">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#e4b472]">
            Input 2: Penghasilan (Juta Rp/Bln)
          </h2>
          <InputMembershipChart
            param={PARAM_PENGHASILAN}
            xMin={0}
            xMax={17.5}
            xLabel="Penghasilan (juta Rp/bulan)"
            height={230}
          />
          <p className="mt-2 text-[11px] leading-relaxed text-[#94a1b8]">
            Rendah: bahu kiri (1.8, 5.5) · Sedang: segitiga (2.2, 6.8, 11.8) · Tinggi: bahu kanan (9.0, 13.5)
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121c2d] p-5">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#e4b472]">
            Output: Kelayakan Beasiswa (Singleton)
          </h2>
          <SingletonOutputChart height={230} />
          <p className="mt-2 text-[11px] leading-relaxed text-[#94a1b8]">
            Sugeno orde-0 menggunakan konstanta tegas z pada rentang 10 sampai 95 dengan defuzzifikasi weighted average.
          </p>
        </div>
      </div>

      {/* Matriks 3x3 & Justifikasi Kuartil */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-[#f8f5ef]">Matriks Rule Base (IF–THEN)</h2>
          <div className="mt-4 overflow-x-auto rounded-lg border border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#162136] text-[11px] uppercase text-[#e4b472]">
                <tr>
                  <th className="px-4 py-3">IPK \ Penghasilan</th>
                  <th className="px-4 py-3">Rendah</th>
                  <th className="px-4 py-3">Sedang</th>
                  <th className="px-4 py-3">Tinggi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="px-4 py-3 font-bold text-[#f8f5ef]">Tinggi</td>
                  <td className="px-4 py-3 text-[#5ec2a6]">Sangat Layak (95)</td>
                  <td className="px-4 py-3 text-[#5ec2a6]">Layak (75)</td>
                  <td className="px-4 py-3 text-[#e4b472]">Dipertimbangkan (45)</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-[#f8f5ef]">Sedang</td>
                  <td className="px-4 py-3 text-[#5ec2a6]">Layak Tinggi (80)</td>
                  <td className="px-4 py-3 text-[#e4b472]">Cukup (55)</td>
                  <td className="px-4 py-3 text-[#e07a67]">Tidak Layak (25)</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-[#f8f5ef]">Rendah</td>
                  <td className="px-4 py-3 text-[#e4b472]">Dipertimbangkan (50)</td>
                  <td className="px-4 py-3 text-[#e07a67]">Tidak Layak (25)</td>
                  <td className="px-4 py-3 text-[#e07a67]">Sangat Tidak Layak (10)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-[#f8f5ef]">
            Justifikasi Batas Kuartil (50 Data)
          </h2>
          <div className="mt-4 overflow-x-auto rounded-lg border border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#162136] text-[11px] uppercase text-[#e4b472]">
                <tr>
                  <th className="px-4 py-2.5">Statistik</th>
                  <th className="px-4 py-2.5">IPK</th>
                  <th className="px-4 py-2.5">Penghasilan (Jt/Bln)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-mono">
                <tr>
                  <td className="px-4 py-2 font-sans text-[#dce3ee]">Minimum</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.ipk.min.toFixed(2)}</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.penghasilan.min.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-sans text-[#dce3ee]">Kuartil 1 (Q1)</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.ipk.q1.toFixed(2)}</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.penghasilan.q1.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-sans text-[#dce3ee]">Median (Q2)</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.ipk.median.toFixed(2)}</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.penghasilan.median.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-sans text-[#dce3ee]">Kuartil 3 (Q3)</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.ipk.q3.toFixed(2)}</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.penghasilan.q3.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-sans text-[#dce3ee]">Maksimum</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.ipk.max.toFixed(2)}</td>
                  <td className="px-4 py-2">{KUARTIL_DATASET.penghasilan.max.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#94a1b8]">
            Batas trapesium dan segitiga diselaraskan dengan sebaran kuartil agar transisi antar-kategori mulus tanpa celah aturan (&alpha; = 0).
          </p>
        </div>
      </div>

      {/* Full 9 Rules List matching app.py Tab 3 */}
      <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
        <h2 className="text-base font-bold text-[#f8f5ef]">Daftar Lengkap Rule Base</h2>
        <div className="mt-4 overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#162136] text-[11px] uppercase text-[#e4b472]">
              <tr>
                <th className="px-4 py-2.5">No</th>
                <th className="px-4 py-2.5">IPK</th>
                <th className="px-4 py-2.5">Penghasilan</th>
                <th className="px-4 py-2.5">Kategori Output</th>
                <th className="px-4 py-2.5">Singleton (z)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {RULE_BASE.map(([ipk, inc, out, z], i) => (
                <tr key={i}>
                  <td className="px-4 py-2.5 font-mono text-[#8e9bb0]">{i + 1}</td>
                  <td className="px-4 py-2.5 text-[#f8f5ef]">{ipk}</td>
                  <td className="px-4 py-2.5 text-[#f8f5ef]">{inc}</td>
                  <td className="px-4 py-2.5 font-semibold text-[#dce3ee]">{out}</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-[#e4b472]">{z}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
