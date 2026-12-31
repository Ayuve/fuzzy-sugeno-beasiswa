export type KategoriFuzzy = "Rendah" | "Sedang" | "Tinggi";

export interface ParameterInput {
  Rendah: [number, number];
  Sedang: [number, number, number];
  Tinggi: [number, number];
}

export interface DerajatKeanggotaan {
  Rendah: number;
  Sedang: number;
  Tinggi: number;
}

export interface HasilFuzzifikasi {
  ipk: DerajatKeanggotaan;
  penghasilan: DerajatKeanggotaan;
}

export interface AturanAktif {
  rule: string;
  ipkKat: KategoriFuzzy;
  penghasilanKat: KategoriFuzzy;
  labelOut: string;
  alpha: number;
  z: number;
}

export interface KandidatInput {
  id: string;
  ipk: number;
  penghasilan: number;
}

export interface KandidatSkor extends KandidatInput {
  skor: number;
  peringkatAsli: number;
}

export const JUMLAH_TERPILIH = 10;

export const PARAM_IPK: ParameterInput = {
  Rendah: [2.75, 3.15],
  Sedang: [2.85, 3.3, 3.8],
  Tinggi: [3.45, 3.92],
};

export const PARAM_PENGHASILAN: ParameterInput = {
  Rendah: [1.8, 5.5],
  Sedang: [2.2, 6.8, 11.8],
  Tinggi: [9.0, 13.5],
};

export const RULE_BASE: ReadonlyArray<[KategoriFuzzy, KategoriFuzzy, string, number]> = [
  ["Tinggi", "Rendah", "Sangat Layak", 95],
  ["Tinggi", "Sedang", "Layak", 75],
  ["Tinggi", "Tinggi", "Dipertimbangkan", 45],
  ["Sedang", "Rendah", "Layak Tinggi", 80],
  ["Sedang", "Sedang", "Cukup", 55],
  ["Sedang", "Tinggi", "Tidak Layak", 25],
  ["Rendah", "Rendah", "Dipertimbangkan", 50],
  ["Rendah", "Sedang", "Tidak Layak", 25],
  ["Rendah", "Tinggi", "Sangat Tidak Layak", 10],
];

export const KUARTIL_DATASET = {
  ipk: { min: 2.68, q1: 3.04, median: 3.19, q3: 3.71, max: 3.99 },
  penghasilan: { min: 1.4, q1: 2.48, median: 6.55, q3: 11.65, max: 16.5 },
};

/** Trapesium bahu kiri: 1 untuk x <= c, turun linear sampai 0 di x = d. */
export function bahuKiri(x: number, c: number, d: number): number {
  if (x <= c) return 1.0;
  if (x >= d) return 0.0;
  return (d - x) / (d - c);
}

/** Trapesium bahu kanan: 0 untuk x <= a, naik linear sampai 1 di x = b. */
export function bahuKanan(x: number, a: number, b: number): number {
  if (x <= a) return 0.0;
  if (x >= b) return 1.0;
  return (x - a) / (b - a);
}

/** Segitiga: 0 di luar (a, c), puncak 1 di x = b. */
export function segitiga(x: number, a: number, b: number, c: number): number {
  if (x <= a || x >= c) return 0.0;
  if (x === b) return 1.0;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

/** Menghitung derajat keanggotaan x pada tiga himpunan (Rendah/Sedang/Tinggi). */
export function hitungKeanggotaan(x: number, param: ParameterInput): DerajatKeanggotaan {
  return {
    Rendah: bahuKiri(x, param.Rendah[0], param.Rendah[1]),
    Sedang: segitiga(x, param.Sedang[0], param.Sedang[1], param.Sedang[2]),
    Tinggi: bahuKanan(x, param.Tinggi[0], param.Tinggi[1]),
  };
}

/** Tahap Fuzzification: nilai tegas (IPK, penghasilan) -> derajat keanggotaan. */
export function fuzzification(ipk: number, penghasilan: number): HasilFuzzifikasi {
  return {
    ipk: hitungKeanggotaan(ipk, PARAM_IPK),
    penghasilan: hitungKeanggotaan(penghasilan, PARAM_PENGHASILAN),
  };
}

/** Tahap Inferensi: evaluasi 9 rule IF-THEN dengan operator AND = min. */
export function inferensi(hasilFuzz: HasilFuzzifikasi): AturanAktif[] {
  const aktif: AturanAktif[] = [];
  for (const [katIpk, katInc, labelOut, z] of RULE_BASE) {
    const alpha = Math.min(hasilFuzz.ipk[katIpk], hasilFuzz.penghasilan[katInc]);
    if (alpha > 0.0) {
      aktif.push({
        rule: `IPK ${katIpk} & Penghasilan ${katInc} -> ${labelOut}`,
        ipkKat: katIpk,
        penghasilanKat: katInc,
        labelOut,
        alpha,
        z,
      });
    }
  }
  return aktif;
}

/** Tahap Defuzzification Sugeno Orde-0: weighted average dibulatkan 4 desimal. */
export function defuzzification(aturanAktif: AturanAktif[]): number {
  let pembilang = 0;
  let penyebut = 0;
  for (const item of aturanAktif) {
    pembilang += item.alpha * item.z;
    penyebut += item.alpha;
  }
  if (penyebut === 0) return 0.0;
  return Math.round((pembilang / penyebut) * 10000) / 10000;
}

/** Pipeline satu kandidat: fuzzification -> inferensi -> defuzzification. */
export function hitungSkor(ipk: number, penghasilan: number): number {
  return defuzzification(inferensi(fuzzification(ipk, penghasilan)));
}

export interface InfoKelayakan {
  kategori: string;
  rentang: string;
  ringkasan: string;
  penjelasan: string;
  minSkor: number;
  maxSkor: number;
  tone: "emerald" | "gold" | "amber" | "coral";
}

export const RENTANG_KELAYAKAN: ReadonlyArray<InfoKelayakan> = [
  {
    kategori: "Sangat Layak",
    rentang: "87,5 – 95,0",
    minSkor: 87.5,
    maxSkor: 100,
    tone: "emerald",
    ringkasan: "Prioritas utama penerima beasiswa UKT.",
    penjelasan:
      "Kombinasi IPK tinggi dan penghasilan orang tua rendah membuat kandidat sangat memenuhi syarat dan menjadi prioritas teratas penerima beasiswa.",
  },
  {
    kategori: "Layak Tinggi",
    rentang: "77,5 – 87,4",
    minSkor: 77.5,
    maxSkor: 87.4999,
    tone: "gold",
    ringkasan: "Layak diprioritaskan pada kelompok penerima teratas.",
    penjelasan:
      "Kandidat memiliki keseimbangan akademik dan kebutuhan ekonomi yang kuat (berada di rentang ambang Top 10 dataset contoh sebesar 77,8 ke atas).",
  },
  {
    kategori: "Layak",
    rentang: "65,0 – 77,4",
    minSkor: 65.0,
    maxSkor: 77.4999,
    tone: "gold",
    ringkasan: "Memenuhi kriteria kelayakan, bersaing sesuai kuota.",
    penjelasan:
      "Kandidat sudah tergolong Layak secara kriteria (mendekati nilai output aturan Layak = 75), namun peluang lolos bergantung pada batas kuota penerima.",
  },
  {
    kategori: "Cukup",
    rentang: "52,5 – 64,9",
    minSkor: 52.5,
    maxSkor: 64.9999,
    tone: "amber",
    ringkasan: "Kelayakan menengah (cadangan).",
    penjelasan:
      "Kondisi akademik dan penghasilan berada di kategori menengah (mendekati aturan Cukup = 55), sehingga hanya dipertimbangkan bila kuota masih tersisa.",
  },
  {
    kategori: "Dipertimbangkan",
    rentang: "35,0 – 52,4",
    minSkor: 35.0,
    maxSkor: 52.4999,
    tone: "amber",
    ringkasan: "Belum menjadi prioritas penerima beasiswa.",
    penjelasan:
      "Salah satu kriteria kuat namun tertahan kriteria lain (misalnya IPK tinggi tetapi keluarga tergolong mampu), sehingga skor berada di rentang pertimbangan (45–50).",
  },
  {
    kategori: "Tidak Layak",
    rentang: "17,5 – 34,9",
    minSkor: 17.5,
    maxSkor: 34.9999,
    tone: "coral",
    ringkasan: "Tidak direkomendasikan menerima beasiswa UKT.",
    penjelasan:
      "Skor pada rentang ini (sekitar singleton 25) menunjukkan kondisi ekonomi tergolong mampu atau prestasi akademik belum mencukupi untuk prioritas bantuan.",
  },
  {
    kategori: "Sangat Tidak Layak",
    rentang: "10,0 – 17,4",
    minSkor: 0.0001,
    maxSkor: 17.4999,
    tone: "coral",
    ringkasan: "Jauh di bawah kriteria kelayakan penerima beasiswa.",
    penjelasan:
      "Skor mendekati batas minimum (10) karena IPK berada di kategori rendah dan penghasilan orang tua tergolong tinggi.",
  },
];

/** Memformat skor kelayakan menjadi 1 angka di belakang koma (contoh: 76,7). */
export function formatSkor(skor: number): string {
  return skor.toFixed(1).replace(".", ",");
}

/** Menentukan kategori & penjelasan kelayakan berdasarkan nilai singleton Sugeno (10–95). */
export function klasifikasiKelayakan(skor: number): InfoKelayakan {
  for (const tier of RENTANG_KELAYAKAN) {
    if (skor >= tier.minSkor) return tier;
  }
  return {
    kategori: "Tidak Terklasifikasi",
    rentang: "0,0",
    minSkor: 0,
    maxSkor: 0,
    tone: "coral",
    ringkasan: "Tidak ada aturan fuzzy yang aktif.",
    penjelasan: "Nilai masukan berada di luar rentang aturan yang aktif sehingga skor bernilai 0,0.",
  };
}

/**
 * Menghitung skor seluruh kandidat lalu mengurutkannya.
 * Tie-breaker: skor terbesar -> penghasilan orang tua lebih kecil -> IPK lebih tinggi.
 */
export function urutkanKandidat(data: KandidatInput[]): KandidatSkor[] {
  const hasil = data.map((k, idx) => ({
    ...k,
    skor: hitungSkor(k.ipk, k.penghasilan),
    peringkatAsli: idx,
  }));

  hasil.sort((a, b) => {
    if (b.skor !== a.skor) return b.skor - a.skor;
    if (a.penghasilan !== b.penghasilan) return a.penghasilan - b.penghasilan;
    if (b.ipk !== a.ipk) return b.ipk - a.ipk;
    return a.peringkatAsli - b.peringkatAsli;
  });

  return hasil.map((item, idx) => ({
    ...item,
    peringkatAsli: idx + 1,
  }));
}
