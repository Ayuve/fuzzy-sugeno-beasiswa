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
