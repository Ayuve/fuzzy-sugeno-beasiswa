"use client";

import React, { useState } from "react";
import { DEFAULT_KANDIDAT } from "@/data/defaultDataset";
import type { KandidatInput } from "@/lib/fuzzySugeno";
import BerandaSection from "./BerandaSection";
import DataPendaftarSection, { type DataSubMode } from "./DataPendaftarSection";
import PeringkatSection from "./PeringkatSection";
import DesainSistemSection from "./DesainSistemSection";

type PageTab = "beranda" | "data" | "peringkat" | "desain";

export default function BeasiswaAppShell() {
  const [activeTab, setActiveTab] = useState<PageTab>("beranda");
  const [activeHomeAnchor, setActiveHomeAnchor] = useState<"top" | "tentang" | "cara">("top");
  const [dataSubMode, setDataSubMode] = useState<DataSubMode>("upload");
  const [dataset, setDataset] = useState<KandidatInput[]>(DEFAULT_KANDIDAT);
  const [datasetLabel, setDatasetLabel] = useState<string>("beasiswa_ukt.xlsx");

  const go = (tab: PageTab, sub?: DataSubMode) => {
    setActiveTab(tab);
    if (tab === "beranda") setActiveHomeAnchor("top");
    if (sub) setDataSubMode(sub);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goHomeSection = (sectionId: "tentang-fuzzy" | "cara-kerja", anchorKey: "tentang" | "cara") => {
    setActiveTab("beranda");
    setActiveHomeAnchor(anchorKey);
    if (typeof window !== "undefined") {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#0b111c] text-[#f4f1ea]">
      {/* Sticky Header matching updated design: /// ScholarRank + Beranda Tentang Fuzzy Cara Kerja Data Pendaftar Peringkat Desain Sistem + Mulai Seleksi */}
      <header className="border-b border-white/10 bg-[#0b111c]/95 backdrop-blur-md sm:sticky sm:top-0 sm:z-30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => go("beranda")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="font-mono text-sm font-bold tracking-tighter text-[#e4b472]">
              ///
            </span>
            <span className="text-base font-bold tracking-tight text-[#f8f5ef]">
              ScholarRank
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-3.5 sm:gap-6" aria-label="Navigasi Utama">
            <button
              type="button"
              onClick={() => go("beranda")}
              className={`border-b-2 pb-0.5 text-xs font-medium transition ${
                activeTab === "beranda" && activeHomeAnchor === "top"
                  ? "border-[#e4b472] text-[#f8f5ef]"
                  : "border-transparent text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => goHomeSection("tentang-fuzzy", "tentang")}
              className={`border-b-2 pb-0.5 text-xs font-medium transition ${
                activeTab === "beranda" && activeHomeAnchor === "tentang"
                  ? "border-[#e4b472] text-[#f8f5ef]"
                  : "border-transparent text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Tentang Fuzzy
            </button>
            <button
              type="button"
              onClick={() => goHomeSection("cara-kerja", "cara")}
              className={`border-b-2 pb-0.5 text-xs font-medium transition ${
                activeTab === "beranda" && activeHomeAnchor === "cara"
                  ? "border-[#e4b472] text-[#f8f5ef]"
                  : "border-transparent text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Cara Kerja
            </button>
            <button
              type="button"
              onClick={() => go("data")}
              className={`border-b-2 pb-0.5 text-xs font-medium transition ${
                activeTab === "data"
                  ? "border-[#e4b472] text-[#f8f5ef]"
                  : "border-transparent text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Data Pendaftar
            </button>
            <button
              type="button"
              onClick={() => go("peringkat")}
              className={`border-b-2 pb-0.5 text-xs font-medium transition ${
                activeTab === "peringkat"
                  ? "border-[#e4b472] text-[#f8f5ef]"
                  : "border-transparent text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Peringkat
            </button>
            <button
              type="button"
              onClick={() => go("desain")}
              className={`border-b-2 pb-0.5 text-xs font-medium transition ${
                activeTab === "desain"
                  ? "border-[#e4b472] text-[#f8f5ef]"
                  : "border-transparent text-[#8e9bb0] hover:text-[#f8f5ef]"
              }`}
            >
              Desain Sistem
            </button>
          </nav>

          <button
            type="button"
            onClick={() => go("peringkat")}
            className="hidden rounded-md bg-[#e4b472] px-4 py-2 text-xs font-bold text-[#0e1522] transition hover:bg-[#ecc287] sm:inline-flex"
          >
            Mulai Seleksi
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-12">
        {activeTab === "beranda" && (
          <BerandaSection
            onGoPeringkat={() => go("peringkat")}
            onGoHitung={() => go("data", "hitung")}
            onGoDesain={() => go("desain")}
          />
        )}

        {activeTab === "data" && (
          <DataPendaftarSection
            dataset={dataset}
            datasetLabel={datasetLabel}
            subMode={dataSubMode}
            onChangeSubMode={setDataSubMode}
            onUploadDataset={(rows, sourceName) => {
              setDataset(rows);
              setDatasetLabel(sourceName);
            }}
            onResetDefault={() => {
              setDataset(DEFAULT_KANDIDAT);
              setDatasetLabel("beasiswa_ukt.xlsx");
            }}
            onGoPeringkat={() => go("peringkat")}
          />
        )}

        {activeTab === "peringkat" && (
          <PeringkatSection dataset={dataset} datasetLabel={datasetLabel} />
        )}

        {activeTab === "desain" && <DesainSistemSection />}
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-7 text-xs text-[#6f7d94] sm:px-8">
          <span>ScholarRank · Sistem Pendukung Keputusan Kelayakan Beasiswa UKT</span>
          <span>Fuzzy Sugeno Orde-0 · Tanpa Library Fuzzy Eksternal</span>
        </div>
      </footer>
    </div>
  );
}
