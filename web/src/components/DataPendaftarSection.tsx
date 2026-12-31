"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  defuzzification,
  formatSkor,
  fuzzification,
  inferensi,
  klasifikasiKelayakan,
  PARAM_IPK,
  PARAM_PENGHASILAN,
  RENTANG_KELAYAKAN,
  type KategoriFuzzy,
  type KandidatInput,
} from "@/lib/fuzzySugeno";
import { TEMPLATE_CONTOH } from "@/data/defaultDataset";
import { InputMembershipChart } from "./MembershipChartSvg";

export type DataSubMode = "upload" | "hitung";

interface Props {
  dataset: KandidatInput[];
  datasetLabel: string;
  subMode: DataSubMode;
  onChangeSubMode: (m: DataSubMode) => void;
  onUploadDataset: (rows: KandidatInput[], sourceName: string) => void;
  onResetDefault: () => void;
  onGoPeringkat: () => void;
}

const KATS: KategoriFuzzy[] = ["Rendah", "Sedang", "Tinggi"];

export default function DataPendaftarSection({
  dataset,
  datasetLabel,
  subMode,
  onChangeSubMode,
  onUploadDataset,
  onResetDefault,
  onGoPeringkat,
}: Props) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Hitung Satu Kandidat state
  const [ipk, setIpk] = useState<number>(3.5);
  const [inc, setInc] = useState<number>(3.0);

  const fuzz = useMemo(() => fuzzification(ipk, inc), [ipk, inc]);
  const aturanAktif = useMemo(() => inferensi(fuzz), [fuzz]);
  const skorAkhir = useMemo(() => defuzzification(aturanAktif), [aturanAktif]);
  const infoKelayakan = useMemo(() => klasifikasiKelayakan(skorAkhir), [skorAkhir]);

  const filteredPreview = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return dataset;
    return dataset.filter((d) => d.id.toLowerCase().includes(q));
  }, [dataset, searchTerm]);

  const handleDownloadTemplateCsv = () => {
    const lines = [
      "ID,IPK,Penghasilan orang tua (juta rupiah/bulan)",
      ...TEMPLATE_CONTOH.map((r) => `${r.id},${r.ipk.toFixed(2)},${r.penghasilan}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_beasiswa_ukt.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplateXlsx = () => {
    const rows = TEMPLATE_CONTOH.map((r) => ({
      ID: r.id,
      IPK: r.ipk,
      "Penghasilan orang tua (juta rupiah/bulan)": r.penghasilan,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "template_beasiswa_ukt.xlsx");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, { header: 1 });
      if (rawRows.length < 2) {
        throw new Error("File kosong atau tidak memiliki baris data.");
      }
      const header = rawRows[0] as unknown[];
      if (!header || header.length < 3) {
        throw new Error("File harus memiliki minimal 3 kolom berurutan: ID, IPK, Penghasilan orang tua.");
      }

      const parsed: KandidatInput[] = [];
      for (let i = 1; i < rawRows.length; i++) {
        const row = rawRows[i] as unknown[];
        if (!row || row.length === 0 || row.every((v) => v === undefined || v === null || String(v).trim() === "")) {
          continue;
        }
        if (row.length < 3) {
          throw new Error(`Baris ${i + 1} memiliki kurang dari 3 kolom.`);
        }
        const id = String(row[0]).trim();
        const ipkVal = Number(String(row[1]).replace(",", "."));
        const incVal = Number(String(row[2]).replace(",", "."));
        if (!Number.isFinite(ipkVal) || !Number.isFinite(incVal)) {
          throw new Error(`Baris ${i + 1} (${id}) memiliki nilai IPK atau penghasilan yang bukan angka valid.`);
        }
        parsed.push({ id, ipk: ipkVal, penghasilan: incVal });
      }

      if (parsed.length === 0) {
        throw new Error("Tidak ada baris valid yang terbaca dari file.");
      }

      onUploadDataset(parsed, file.name);
    } catch (err) {
      setUploadError(
        `Format file belum sesuai (${err instanceof Error ? err.message : String(err)}). ` +
          "Pastikan file memiliki 3 kolom (ID, IPK, Penghasilan) dengan nilai angka valid pada kolom ke-2 dan ke-3."
      );
    } finally {
      e.target.value = "";
    }
  };

  const numPembilang = aturanAktif.reduce((acc, item) => acc + item.alpha * item.z, 0);
  const denPenyebut = aturanAktif.reduce((acc, item) => acc + item.alpha, 0);

  return (
    <div className="space-y-8">
      {/* Header + Sub-mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#f8f5ef] sm:text-4xl">
            Data Pendaftar &amp; Simulasi
          </h1>
          <p className="mt-2 text-xs text-[#94a1b8] sm:text-sm">
            Kelola berkas masukan pendaftar beasiswa (.xlsx / .csv) atau hitung skor satu kandidat secara langsung.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-white/10 bg-[#131d2f] p-1 text-xs">
          <button
            type="button"
            onClick={() => onChangeSubMode("upload")}
            className={`rounded-md px-3.5 py-2 font-semibold transition ${
              subMode === "upload"
                ? "bg-[#e4b472] text-[#0e1522]"
                : "text-[#9aa7bc] hover:text-[#f8f5ef]"
            }`}
          >
            Unggah &amp; Data Pendaftar
          </button>
          <button
            type="button"
            onClick={() => onChangeSubMode("hitung")}
            className={`rounded-md px-3.5 py-2 font-semibold transition ${
              subMode === "hitung"
                ? "bg-[#e4b472] text-[#0e1522]"
                : "text-[#9aa7bc] hover:text-[#f8f5ef]"
            }`}
          >
            Hitung Satu Kandidat
          </button>
        </div>
      </div>

      {subMode === "upload" ? (
        <div className="space-y-6">
          {/* Upload + Template Card */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6 lg:col-span-7">
              <h2 className="text-base font-bold text-[#f8f5ef]">
                Unggah Data Pendaftar (.xlsx atau .csv)
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#94a1b8]">
                Kosongkan jika ingin memakai dataset contoh bawaan (<span className="font-mono text-[#e4b472]">beasiswa_ukt.xlsx</span>, 50 pendaftar).
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded-md bg-[#e4b472] px-4 py-2 text-xs font-bold text-[#0e1522] transition hover:bg-[#ecc287]">
                  Pilih File Excel / CSV
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={onResetDefault}
                  className="rounded-md border border-white/15 bg-[#172338] px-4 py-2 text-xs font-semibold text-[#dce3ee] transition hover:border-white/30"
                >
                  Pakai Data Bawaan (50 Data)
                </button>
                <button
                  type="button"
                  onClick={onGoPeringkat}
                  className="rounded-md border border-[#e4b472]/40 px-4 py-2 text-xs font-semibold text-[#e4b472] transition hover:bg-[#e4b472]/10"
                >
                  Lihat Hasil Peringkat
                </button>
              </div>

              {uploadError && (
                <div className="mt-4 rounded-lg border border-[#e07a67]/40 bg-[#e07a67]/10 px-4 py-3 text-xs text-[#f2b5aa]">
                  {uploadError}
                </div>
              )}

              <div className="mt-5 border-t border-white/10 pt-4 text-xs text-[#94a1b8]">
                <p className="font-semibold text-[#dce3ee]">Panduan Format Data:</p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>
                    <strong>Kolom 1 — ID:</strong> identitas pendaftar (contoh: <span className="font-mono">M01</span>).
                  </li>
                  <li>
                    <strong>Kolom 2 — IPK:</strong> skala <span className="font-mono">0.00</span> sampai <span className="font-mono">4.00</span> (gunakan titik <span className="font-mono">.</span> pada CSV).
                  </li>
                  <li>
                    <strong>Kolom 3 — Penghasilan orang tua:</strong> satuan <strong>juta rupiah/bulan</strong> (contoh: Rp 2.500.000 ditulis <span className="font-mono">2.5</span>).
                  </li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6 lg:col-span-5">
              <h2 className="text-base font-bold text-[#f8f5ef]">Contoh &amp; Template Data</h2>
              <pre className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-[#0c1320] p-3.5 font-mono text-[11px] leading-relaxed text-[#cfd8e6]">
                {`ID,IPK,Penghasilan orang tua (juta rupiah/bulan)\nM01,3.64,4.9\nM02,2.99,15.9\nM03,3.90,3.3`}
              </pre>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplateCsv}
                  className="rounded-md border border-white/15 bg-[#172338] px-3.5 py-2 text-xs font-semibold text-[#f4f1ea] transition hover:border-[#e4b472]/60"
                >
                  Unduh Template CSV
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTemplateXlsx}
                  className="rounded-md border border-white/15 bg-[#172338] px-3.5 py-2 text-xs font-semibold text-[#f4f1ea] transition hover:border-[#e4b472]/60"
                >
                  Unduh Template Excel (.xlsx)
                </button>
              </div>
              <div className="mt-4 rounded-lg border border-white/10 bg-[#0e1726] px-3.5 py-2.5 text-xs text-[#94a1b8]">
                Sumber aktif saat ini: <strong className="text-[#e4b472]">{datasetLabel}</strong> ({dataset.length} baris)
              </div>
            </div>
          </div>

          {/* Dataset Preview Table */}
          <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#f8f5ef]">
                Pratinjau Data Masukan ({filteredPreview.length} dari {dataset.length} data)
              </h2>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari ID (mis. M12)"
                className="w-48 rounded-md border border-white/10 bg-[#0d1523] px-3 py-1.5 text-xs text-[#f8f5ef] placeholder-[#68768e] focus:border-[#e4b472] focus:outline-none"
              />
            </div>

            <div className="mt-4 max-h-80 overflow-y-auto rounded-lg border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#162136] text-[11px] uppercase tracking-wider text-[#e4b472]">
                  <tr>
                    <th className="px-4 py-2.5">No</th>
                    <th className="px-4 py-2.5">ID</th>
                    <th className="px-4 py-2.5">IPK</th>
                    <th className="px-4 py-2.5">Penghasilan Orang Tua (jt/bln)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredPreview.map((r, i) => (
                    <tr key={`${r.id}-${i}`} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-2.5 font-mono text-[#8e9bb0]">{i + 1}</td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-[#f8f5ef]">{r.id}</td>
                      <td className="px-4 py-2.5 font-mono text-[#dce3ee]">{r.ipk.toFixed(2)}</td>
                      <td className="px-4 py-2.5 font-mono text-[#dce3ee]">{r.penghasilan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== HITUNG SATU KANDIDAT ==================== */
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Input Sliders & Presets */}
            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6 lg:col-span-6">
              <h2 className="text-base font-bold text-[#f8f5ef]">Parameter Kandidat</h2>
              <p className="mt-1 text-xs text-[#94a1b8]">
                Masukkan IPK (0.00–4.00) dan penghasilan orang tua (juta Rp/bulan, mis. Rp 3.000.000 diisi 3.0).
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="ipk-num" className="text-xs font-semibold text-[#dce3ee]">
                      IPK (skala 0.00 – 4.00)
                    </label>
                    <input
                      id="ipk-num"
                      type="number"
                      min={0}
                      max={4}
                      step={0.01}
                      value={ipk}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v)) setIpk(Math.max(0, Math.min(4, v)));
                      }}
                      className="w-24 rounded-md border border-white/15 bg-[#0d1523] px-3 py-1.5 text-right font-mono text-xs font-bold text-[#f8f5ef] focus:border-[#e4b472] focus:outline-none"
                    />
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={4}
                    step={0.01}
                    value={Math.max(2, Math.min(4, ipk))}
                    onChange={(e) => setIpk(Number(e.target.value))}
                    className="w-full accent-[#e4b472]"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="inc-num" className="text-xs font-semibold text-[#dce3ee]">
                      Penghasilan Orang Tua (juta Rp/bulan)
                    </label>
                    <input
                      id="inc-num"
                      type="number"
                      min={0}
                      max={50}
                      step={0.1}
                      value={inc}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v)) setInc(Math.max(0, Math.min(50, v)));
                      }}
                      className="w-24 rounded-md border border-white/15 bg-[#0d1523] px-3 py-1.5 text-right font-mono text-xs font-bold text-[#f8f5ef] focus:border-[#e4b472] focus:outline-none"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={17.5}
                    step={0.1}
                    value={Math.max(0, Math.min(17.5, inc))}
                    onChange={(e) => setInc(Number(e.target.value))}
                    className="w-full accent-[#e4b472]"
                  />
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94a1b8]">
                  Contoh Cepat dari Dataset:
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[
                    { label: "M46 (3.92 · Rp 2.4 jt)", ipk: 3.92, inc: 2.4 },
                    { label: "M12 (3.59 · Rp 2.3 jt)", ipk: 3.59, inc: 2.3 },
                    { label: "M11 (Batas Top 10 · 77,8)", ipk: 3.16, inc: 2.5 },
                    { label: "M48 (3.99 · Rp 11.6 jt)", ipk: 3.99, inc: 11.6 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setIpk(p.ipk);
                        setInc(p.inc);
                      }}
                      className="rounded-full border border-white/15 bg-[#172338] px-3 py-1 text-[11px] font-medium text-[#dce3ee] transition hover:border-[#e4b472]"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Score Result + Formula */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-6">
              <div className="rounded-xl border border-white/10 border-t-2 border-t-[#e4b472] bg-[#121c2d] p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#94a1b8]">
                  Skor Kelayakan (Hasil Defuzzification)
                </p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-serif text-5xl font-bold text-[#f8f5ef]">
                      {formatSkor(skorAkhir)}
                    </span>
                    <span className="font-mono text-xs text-[#8e9bb0]">/ 95</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        infoKelayakan.tone === "emerald"
                          ? "border-[#5ec2a6]/50 bg-[#5ec2a6]/15 text-[#5ec2a6]"
                          : infoKelayakan.tone === "gold"
                            ? "border-[#e4b472]/50 bg-[#e4b472]/15 text-[#e4b472]"
                            : infoKelayakan.tone === "amber"
                              ? "border-[#e4b472]/35 bg-[#e4b472]/10 text-[#f0cfa0]"
                              : "border-[#e07a67]/50 bg-[#e07a67]/15 text-[#f2b5aa]"
                      }`}
                    >
                      {infoKelayakan.kategori} ({infoKelayakan.rentang})
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium ${
                        skorAkhir >= 77.8379
                          ? "border-[#e4b472]/40 bg-[#e4b472]/10 text-[#e4b472]"
                          : "border-white/15 bg-white/5 text-[#94a1b8]"
                      }`}
                    >
                      {skorAkhir >= 77.8379
                        ? "● Masuk Rentang Top 10 (≥ 77,8)"
                        : "○ Di Bawah Batas Top 10 (< 77,8)"}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#94a1b8]">
                  Rule aktif: <strong className="font-mono text-[#f8f5ef]">{aturanAktif.length}</strong> aturan dari 9 rule base.
                </p>

                {/* Keterangan Interpretasi Skor Kelayakan */}
                <div className="mt-4 rounded-lg border border-white/10 bg-[#0d1523] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#e4b472]">
                      Keterangan Skor Kelayakan
                    </span>
                    <span className="text-[11px] font-semibold text-[#f8f5ef]">
                      {infoKelayakan.ringkasan}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#b4bfd1]">
                    {infoKelayakan.penjelasan}
                  </p>

                  <div className="mt-3 border-t border-white/10 pt-2.5">
                    <p className="mb-2 text-[10.5px] font-medium text-[#8e9bb0]">
                      Acuan kategori skor (skala 10–95):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {RENTANG_KELAYAKAN.map((tier) => {
                        const isActive = tier.kategori === infoKelayakan.kategori;
                        return (
                          <span
                            key={tier.kategori}
                            className={`rounded border px-2 py-0.5 text-[10.5px] transition ${
                              isActive
                                ? "border-[#e4b472] bg-[#e4b472]/20 font-semibold text-[#f8f5ef]"
                                : "border-white/10 bg-[#121c2d] text-[#7f8ca3]"
                            }`}
                          >
                            {tier.rentang}: {tier.kategori}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0d1523] p-5 font-mono text-xs leading-relaxed text-[#cfd8e6]">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#e4b472]">
                  Perhitungan Weighted Average
                </div>
                {aturanAktif.length > 0 ? (
                  <>
                    <div className="break-words text-[#94a1b8]">
                      Skor = [
                      {aturanAktif.map((a) => `(${a.alpha.toFixed(2)} * ${a.z})`).join(" + ")}] / [
                      {aturanAktif.map((a) => a.alpha.toFixed(2)).join(" + ")}]
                    </div>
                    <div className="mt-1.5 text-[#f8f5ef]">
                      Skor = {numPembilang.toFixed(2)} / {denPenyebut.toFixed(2)} ≈{" "}
                      <strong className="text-[#e4b472]">{formatSkor(skorAkhir)}</strong>
                    </div>
                  </>
                ) : (
                  <div className="text-[#94a1b8]">Tidak ada rule aktif (penyebut = 0). Skor = 0,0</div>
                )}
              </div>
            </div>
          </div>

          {/* Fuzzification & Rule Aktif Tables */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
              <h3 className="text-sm font-bold text-[#f8f5ef]">
                Fuzzification (Kedekatan ke Kategori 0–1)
              </h3>
              <div className="mt-3 overflow-x-auto rounded-lg border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#162136] text-[11px] uppercase text-[#e4b472]">
                    <tr>
                      <th className="px-4 py-2.5">Himpunan</th>
                      <th className="px-4 py-2.5">mu IPK</th>
                      <th className="px-4 py-2.5">mu Penghasilan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {KATS.map((k) => (
                      <tr key={k}>
                        <td className="px-4 py-2.5 font-semibold text-[#f8f5ef]">{k}</td>
                        <td className="px-4 py-2.5 font-mono text-[#dce3ee]">
                          {fuzz.ipk[k].toFixed(4)}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#dce3ee]">
                          {fuzz.penghasilan[k].toFixed(4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
              <h3 className="text-sm font-bold text-[#f8f5ef]">
                Rule Aktif (Aturan yang Dipakai Menghitung Skor)
              </h3>
              <div className="mt-3 overflow-x-auto rounded-lg border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#162136] text-[11px] uppercase text-[#e4b472]">
                    <tr>
                      <th className="px-4 py-2.5">Aturan</th>
                      <th className="px-4 py-2.5">alpha</th>
                      <th className="px-4 py-2.5">z</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {aturanAktif.length > 0 ? (
                      aturanAktif.map((a, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2.5 text-[#dce3ee]">{a.rule}</td>
                          <td className="px-4 py-2.5 font-mono text-[#f8f5ef]">
                            {a.alpha.toFixed(4)}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[#e4b472]">{a.z}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-[#94a1b8]">
                          Tidak ada rule aktif.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Live Curve Position */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-5">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#e4b472]">
                Posisi IPK Kandidat pada Kurva Keanggotaan
              </h3>
              <InputMembershipChart
                param={PARAM_IPK}
                xMin={2.5}
                xMax={4.0}
                xLabel="IPK"
                markerX={ipk}
                height={215}
              />
            </div>
            <div className="rounded-xl border border-white/10 bg-[#121c2d] p-5">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#e4b472]">
                Posisi Penghasilan pada Kurva Keanggotaan
              </h3>
              <InputMembershipChart
                param={PARAM_PENGHASILAN}
                xMin={0}
                xMax={17.5}
                xLabel="Penghasilan (juta Rp/bulan)"
                markerX={inc}
                height={215}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
