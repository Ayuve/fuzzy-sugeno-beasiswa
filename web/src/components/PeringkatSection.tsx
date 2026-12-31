"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  formatSkor,
  JUMLAH_TERPILIH,
  klasifikasiKelayakan,
  urutkanKandidat,
  type KandidatInput,
} from "@/lib/fuzzySugeno";

interface Props {
  dataset: KandidatInput[];
  datasetLabel: string;
}

export default function PeringkatSection({ dataset, datasetLabel }: Props) {
  const [searchId, setSearchId] = useState<string>("");
  const [kuota, setKuota] = useState<number>(Math.min(JUMLAH_TERPILIH, dataset.length));
  const [showMode, setShowMode] = useState<"all" | "lolos">("all");

  const validKuota = Math.max(1, Math.min(dataset.length, kuota || 1));

  const sortedAll = useMemo(() => urutkanKandidat(dataset), [dataset]);

  const skorFreq = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of sortedAll) {
      const k = r.skor.toFixed(4);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return map;
  }, [sortedAll]);

  const displayedRows = useMemo(() => {
    const base = showMode === "lolos" ? sortedAll.slice(0, validKuota) : sortedAll;
    const q = searchId.trim().toLowerCase();
    if (!q) return base;
    return base.filter((r) => r.id.toLowerCase().includes(q));
  }, [sortedAll, showMode, validKuota, searchId]);

  const topLolos = useMemo(() => sortedAll.slice(0, validKuota), [sortedAll, validKuota]);

  const handleDownloadXlsx = () => {
    const rows = topLolos.map((r) => ({
      Peringkat: r.peringkatAsli,
      ID: r.id,
      IPK: r.ipk,
      "Penghasilan orang tua (juta rupiah/bulan)": r.penghasilan,
      "Skor (hasil defuzzification)": r.skor,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Peringkat");
    XLSX.writeFile(wb, "peringkat.xlsx");
  };

  const handleDownloadCsv = () => {
    const lines = [
      "Peringkat,ID,IPK,Penghasilan orang tua (juta rupiah/bulan),Skor (hasil defuzzification)",
      ...topLolos.map(
        (r) =>
          `${r.peringkatAsli},${r.id},${r.ipk.toFixed(2)},${r.penghasilan},${r.skor.toFixed(4)}`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "peringkat.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header matching PDF Page 2 */}
      <div>
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#f8f5ef]">
          Peringkat Kandidat
        </h1>
        <p className="mt-2 text-xs text-[#94a1b8] sm:text-sm">
          Hasil perhitungan asli Fuzzy Sugeno Orde-0 pada{" "}
          <span className="font-mono text-[#e4b472]">{datasetLabel}</span> ({dataset.length} pendaftar).
        </p>
      </div>

      {/* 3 Big KPI Cards matching PDF Page 2 */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#121c2d] px-6 py-5">
          <div className="text-xs font-medium text-[#94a1b8]">Pendaftar</div>
          <div className="mt-2 font-serif text-3xl font-bold text-[#f8f5ef]">
            {dataset.length}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121c2d] px-6 py-5">
          <div className="text-xs font-medium text-[#94a1b8]">Kuota</div>
          <div className="mt-2 font-serif text-3xl font-bold text-[#f8f5ef]">
            {validKuota}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121c2d] px-6 py-5">
          <div className="text-xs font-medium text-[#94a1b8]">Lolos</div>
          <div className="mt-2 font-serif text-3xl font-bold text-[#f8f5ef]">
            {topLolos.length}
          </div>
        </div>
      </div>

      {/* Filter & Download Bar matching PDF Page 2 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="cari-id" className="mb-1.5 block text-xs text-[#94a1b8]">
              Cari ID
            </label>
            <input
              id="cari-id"
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="M42"
              className="w-44 rounded-md border border-white/10 bg-[#162134] px-3.5 py-2 text-xs text-[#f8f5ef] placeholder-[#5e6d85] focus:border-[#e4b472] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="kuota-input" className="mb-1.5 block text-xs text-[#94a1b8]">
              Kuota
            </label>
            <input
              id="kuota-input"
              type="number"
              min={1}
              max={dataset.length}
              value={validKuota}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!Number.isNaN(v)) setKuota(Math.max(1, Math.min(dataset.length, v)));
              }}
              className="w-28 rounded-md border border-white/10 bg-[#162134] px-3.5 py-2 font-mono text-xs text-[#f8f5ef] focus:border-[#e4b472] focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-md border border-white/10 bg-[#131d2f] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setShowMode("all")}
              className={`rounded px-3 py-1.5 font-semibold transition ${
                showMode === "all"
                  ? "bg-[#1e2c44] text-[#f8f5ef]"
                  : "text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Semua ({dataset.length})
            </button>
            <button
              type="button"
              onClick={() => setShowMode("lolos")}
              className={`rounded px-3 py-1.5 font-semibold transition ${
                showMode === "lolos"
                  ? "bg-[#1e2c44] text-[#e4b472]"
                  : "text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Hanya Lolos ({validKuota})
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="rounded-md border border-white/15 bg-[#162134] px-4 py-2 text-xs font-semibold text-[#f4f1ea] transition hover:border-[#e4b472]/60"
          >
            Unduh peringkat.csv
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsx}
            className="rounded-md bg-[#e4b472] px-5 py-2 text-xs font-bold text-[#0e1522] transition hover:bg-[#ecc287]"
          >
            Unduh Hasil (.xlsx)
          </button>
        </div>
      </div>

      {/* Main Ranking Table matching PDF Page 2 */}
      <div className="overflow-x-auto border-t border-white/10">
        <table className="w-full text-left text-xs sm:text-[13px]">
          <thead>
            <tr className="border-b border-white/15 text-[#e4b472]">
              <th className="py-3 pr-2.5 font-semibold whitespace-nowrap">Peringkat</th>
              <th className="px-2.5 py-3 font-semibold whitespace-nowrap">ID</th>
              <th className="px-2.5 py-3 font-semibold whitespace-nowrap">IPK</th>
              <th className="px-2.5 py-3 font-semibold whitespace-nowrap">Penghasilan (jt)</th>
              <th className="px-2.5 py-3 font-semibold whitespace-nowrap">Skor</th>
              <th className="px-2.5 py-3 font-semibold whitespace-nowrap">Kategori</th>
              <th className="py-3 pl-2.5 font-semibold whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {displayedRows.map((row) => {
              const isLolos = row.peringkatAsli <= validKuota;
              const isTied = (skorFreq.get(row.skor.toFixed(4)) ?? 0) > 1;
              const info = klasifikasiKelayakan(row.skor);
              return (
                <tr
                  key={`${row.peringkatAsli}-${row.id}`}
                  className={isLolos ? "hover:bg-white/[0.02]" : "text-[#8a96aa] hover:bg-white/[0.015]"}
                >
                  <td className="py-3 pr-2.5 font-mono font-semibold text-[#f8f5ef] whitespace-nowrap">
                    {row.peringkatAsli}
                  </td>
                  <td className="px-2.5 py-3 font-mono font-semibold text-[#f8f5ef] whitespace-nowrap">
                    {row.id}
                  </td>
                  <td className="px-2.5 py-3 font-mono whitespace-nowrap">{row.ipk.toFixed(2)}</td>
                  <td className="px-2.5 py-3 font-mono whitespace-nowrap">{row.penghasilan}</td>
                  <td className="px-2.5 py-3 font-mono font-semibold whitespace-nowrap">
                    {formatSkor(row.skor)}
                    {isTied && isLolos && (
                      <span className="ml-2 inline-block rounded border border-[#e4b472]/35 bg-[#e4b472]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#e4b472] whitespace-nowrap">
                        Tie-breaker
                      </span>
                    )}
                  </td>
                  <td className="px-2.5 py-3 text-xs font-medium text-[#cfd8e6] whitespace-nowrap">
                    {info.kategori}
                  </td>
                  <td className="py-3 pl-2.5 font-medium whitespace-nowrap">
                    {isLolos ? (
                      <span className="text-[#e4b472]">● Lolos</span>
                    ) : (
                      <span className="text-[#7c889e]">○ Tidak lolos</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Analisis Hasil Seleksi (preserving README.md / report analysis 100%) */}
      <div className="rounded-xl border border-white/10 bg-[#121c2d] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#f8f5ef]">
          Analisis Hasil Seleksi (Top 10 dari 50 Pendaftar)
        </h2>
        <div className="mt-4 grid gap-6 text-xs leading-relaxed text-[#a8b3c7] md:grid-cols-2">
          <div className="space-y-2 border-t border-white/10 pt-3">
            <p className="font-bold text-[#f8f5ef]">Keseimbangan Akademik &amp; Ekonomi</p>
            <p>
              Seluruh 10 kandidat terpilih berasal dari kelompok berpenghasilan rendah (
              <span className="font-mono text-[#e4b472]">1,4–3,3</span> juta/bulan, di bawah median{" "}
              <span className="font-mono">6,55</span> juta) dengan IPK kategori <em>Tinggi</em> atau{" "}
              <em>Sedang</em>. Kandidat dengan IPK sangat tinggi tetapi berpenghasilan tinggi seperti{" "}
              <span className="font-mono text-[#f8f5ef]">M48</span> (IPK <span className="font-mono">3,99</span>,
              penghasilan <span className="font-mono">11,6</span> juta, skor <span className="font-mono">46,9</span>)
              tersaring keluar karena tergolong mampu secara ekonomi.
            </p>
          </div>
          <div className="space-y-2 border-t border-white/10 pt-3">
            <p className="font-bold text-[#f8f5ef]">Penerapan Tie-Breaker</p>
            <p>
              Empat kandidat pada peringkat 1–4 (
              <span className="font-mono text-[#f8f5ef]">M42, M49, M24, M41</span>) memperoleh skor
              identik <span className="font-mono text-[#e4b472]">95,0</span>, lalu diurutkan
              berdasarkan penghasilan orang tua terkecil (
              <span className="font-mono">1,4 &lt; 1,5 &lt; 1,7 &lt; 2,0</span>). Hal yang sama berlaku pada{" "}
              <span className="font-mono text-[#f8f5ef]">M37</span> dan{" "}
              <span className="font-mono text-[#f8f5ef]">M18</span> di peringkat 8–9 dengan skor{" "}
              <span className="font-mono text-[#e4b472]">80,0</span> (
              <span className="font-mono">1,7 &lt; 2,2</span>).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
