"""
Tugas Besar SubCLO-2 (Reasoning): Fuzzy Systems
Kasus 2 - Seleksi Beasiswa UKT (Kelompok 14)
Mata Kuliah Kecerdasan Buatan - S1 Sains Data, Telkom University Purwokerto

Sistem inferensi fuzzy Sugeno orde-0 yang ditulis manual (tanpa library fuzzy).
Library yang dipakai hanya pandas/openpyxl (baca-tulis Excel) dan matplotlib
(opsional, hanya untuk membuat grafik).

Alur program:
    1. baca_data          : membaca beasiswa_ukt.xlsx
    2. fuzzification      : IPK & penghasilan -> derajat keanggotaan
    3. inferensi          : evaluasi 9 aturan IF-THEN (operator AND = min)
    4. defuzzification    : weighted average -> skor kelayakan
    5. simpan_peringkat   : 10 skor terbesar -> peringkat.xlsx

Cara menjalankan:  python fuzzy_beasiswa.py
"""

import os
import sys

import pandas as pd

# ---------------------------------------------------------------------------
# KONFIGURASI
# ---------------------------------------------------------------------------
FILE_INPUT = "beasiswa_ukt.xlsx"
FILE_OUTPUT = "peringkat.xlsx"
FILE_GRAFIK = "grafik_fungsi_keanggotaan.png"
JUMLAH_TERPILIH = 10  # kuota beasiswa

KOLOM_SKOR = "Skor (hasil defuzzification)"

# Parameter fungsi keanggotaan input
#   Rendah -> bahu kiri  (c, d)      : 1 sampai c, turun linear ke 0 di d
#   Sedang -> segitiga   (a, b, c)   : puncak 1 di b
#   Tinggi -> bahu kanan (a, b)      : naik dari 0 di a, penuh 1 mulai b
PARAM_IPK = {
    "Rendah": (2.75, 3.15),
    "Sedang": (2.85, 3.30, 3.80),
    "Tinggi": (3.45, 3.92),
}
PARAM_PENGHASILAN = {  # juta rupiah per bulan
    "Rendah": (1.8, 5.5),
    "Sedang": (2.2, 6.8, 11.8),
    "Tinggi": (9.0, 13.5),
}

# Rule base: (kategori IPK, kategori penghasilan, label output, nilai singleton z)
RULE_BASE = [
    ("Tinggi", "Rendah", "Sangat Layak", 95),
    ("Tinggi", "Sedang", "Layak", 75),
    ("Tinggi", "Tinggi", "Dipertimbangkan", 45),
    ("Sedang", "Rendah", "Layak Tinggi", 80),
    ("Sedang", "Sedang", "Cukup", 55),
    ("Sedang", "Tinggi", "Tidak Layak", 25),
    ("Rendah", "Rendah", "Dipertimbangkan", 50),
    ("Rendah", "Sedang", "Tidak Layak", 25),
    ("Rendah", "Tinggi", "Sangat Tidak Layak", 10),
]


# ---------------------------------------------------------------------------
# FUNGSI KEANGGOTAAN (bentuk dasar)
# ---------------------------------------------------------------------------
def bahu_kiri(x, c, d):
    """Trapesium bahu kiri: 1 untuk x <= c, turun linear sampai 0 di x = d."""
    if x <= c:
        return 1.0
    if x >= d:
        return 0.0
    return (d - x) / (d - c)


def bahu_kanan(x, a, b):
    """Trapesium bahu kanan: 0 untuk x <= a, naik linear sampai 1 di x = b."""
    if x <= a:
        return 0.0
    if x >= b:
        return 1.0
    return (x - a) / (b - a)


def segitiga(x, a, b, c):
    """Segitiga: 0 di luar (a, c), puncak 1 di x = b."""
    if x <= a or x >= c:
        return 0.0
    if x == b:
        return 1.0
    if x < b:
        return (x - a) / (b - a)
    return (c - x) / (c - b)


def hitung_keanggotaan(x, param):
    """Menghitung derajat keanggotaan x pada tiga himpunan (Rendah/Sedang/Tinggi)."""
    return {
        "Rendah": bahu_kiri(x, *param["Rendah"]),
        "Sedang": segitiga(x, *param["Sedang"]),
        "Tinggi": bahu_kanan(x, *param["Tinggi"]),
    }


# ---------------------------------------------------------------------------
# 1. MEMBACA DATA
# ---------------------------------------------------------------------------
def baca_data(nama_file=FILE_INPUT):
    """Membaca data pendaftar dari file Excel.

    Kolom yang diharapkan berurutan: ID, IPK, Penghasilan orang tua.
    """
    if not os.path.exists(nama_file):
        raise FileNotFoundError(
            f"File '{nama_file}' tidak ditemukan. Letakkan di folder yang sama "
            "dengan program atau berikan path-nya: python fuzzy_beasiswa.py <path>"
        )
    df = pd.read_excel(nama_file)
    df.columns = [str(c).strip() for c in df.columns]
    if df.shape[1] < 3:
        raise ValueError("File harus memiliki minimal 3 kolom: ID, IPK, Penghasilan.")
    return df


# ---------------------------------------------------------------------------
# 2. FUZZIFICATION
# ---------------------------------------------------------------------------
def fuzzification(ipk, penghasilan):
    """Mengubah nilai tegas (IPK, penghasilan) menjadi derajat keanggotaan."""
    return {
        "ipk": hitung_keanggotaan(ipk, PARAM_IPK),
        "penghasilan": hitung_keanggotaan(penghasilan, PARAM_PENGHASILAN),
    }


# ---------------------------------------------------------------------------
# 3. INFERENSI
# ---------------------------------------------------------------------------
def inferensi(hasil_fuzzifikasi):
    """Mengevaluasi seluruh rule. Kekuatan rule (alpha) = min(mu_IPK, mu_penghasilan).

    Hanya rule dengan alpha > 0 yang dikembalikan (rule aktif).
    """
    mu_ipk = hasil_fuzzifikasi["ipk"]
    mu_inc = hasil_fuzzifikasi["penghasilan"]
    aturan_aktif = []
    for kat_ipk, kat_inc, label_out, z in RULE_BASE:
        alpha = min(mu_ipk[kat_ipk], mu_inc[kat_inc])
        if alpha > 0.0:
            aturan_aktif.append(
                {
                    "rule": f"IPK {kat_ipk} & Penghasilan {kat_inc} -> {label_out}",
                    "alpha": alpha,
                    "z": z,
                }
            )
    return aturan_aktif


# ---------------------------------------------------------------------------
# 4. DEFUZZIFICATION (Sugeno orde-0, weighted average)
# ---------------------------------------------------------------------------
def defuzzification(aturan_aktif):
    """Skor = sum(alpha_i * z_i) / sum(alpha_i), dibulatkan 4 desimal."""
    pembilang = sum(item["alpha"] * item["z"] for item in aturan_aktif)
    penyebut = sum(item["alpha"] for item in aturan_aktif)
    if penyebut == 0:
        return 0.0
    return round(pembilang / penyebut, 4)


# ---------------------------------------------------------------------------
# PROSES GABUNGAN: hitung skor seluruh data + pengurutan
# ---------------------------------------------------------------------------
def hitung_skor(ipk, penghasilan):
    """Pipeline satu kandidat: fuzzification -> inferensi -> defuzzification."""
    return defuzzification(inferensi(fuzzification(ipk, penghasilan)))


def urutkan_kandidat(df):
    """Menghitung skor semua kandidat lalu mengurutkannya.

    Urutan: skor terbesar. Jika skor sama -> penghasilan orang tua lebih kecil,
    lalu IPK lebih tinggi.
    """
    kol_ipk, kol_inc = df.columns[1], df.columns[2]
    hasil = df.copy()
    hasil[KOLOM_SKOR] = [
        hitung_skor(float(r[kol_ipk]), float(r[kol_inc])) for _, r in hasil.iterrows()
    ]
    hasil = hasil.sort_values(
        by=[KOLOM_SKOR, kol_inc, kol_ipk], ascending=[False, True, False]
    ).reset_index(drop=True)
    return hasil


# ---------------------------------------------------------------------------
# 5. MENYIMPAN OUTPUT
# ---------------------------------------------------------------------------
def simpan_peringkat(hasil_terurut, file_output=FILE_OUTPUT, jumlah=JUMLAH_TERPILIH):
    """Mengambil 10 teratas, menambah kolom Peringkat, lalu menyimpan ke Excel."""
    top = hasil_terurut.head(jumlah).copy()
    top.insert(0, "Peringkat", range(1, len(top) + 1))
    top.to_excel(file_output, index=False)
    return top


# ---------------------------------------------------------------------------
# GRAFIK (opsional) - dipakai juga oleh app.py
# ---------------------------------------------------------------------------
def buat_grafik():
    """Membuat figure matplotlib: MF input IPK, MF input penghasilan, singleton output."""
    import matplotlib

    matplotlib.use("Agg")  # tanpa jendela GUI, aman dijalankan di server
    import matplotlib.pyplot as plt
    import numpy as np

    fig, axes = plt.subplots(3, 1, figsize=(9, 11))

    x_ipk = np.linspace(2.5, 4.0, 300)
    x_inc = np.linspace(0, 17.5, 300)
    for kat in ("Rendah", "Sedang", "Tinggi"):
        axes[0].plot(x_ipk, [hitung_keanggotaan(x, PARAM_IPK)[kat] for x in x_ipk], label=kat, lw=2)
        axes[1].plot(x_inc, [hitung_keanggotaan(x, PARAM_PENGHASILAN)[kat] for x in x_inc], label=kat, lw=2)
    axes[0].set_title("Fungsi Keanggotaan Input 1: IPK")
    axes[0].set_xlabel("IPK")
    axes[1].set_title("Fungsi Keanggotaan Input 2: Penghasilan Orang Tua (juta Rp/bulan)")
    axes[1].set_xlabel("Penghasilan (juta Rp/bulan)")
    for ax in axes[:2]:
        ax.set_ylabel("Derajat keanggotaan")
        ax.legend()
        ax.grid(True, linestyle="--", alpha=0.5)

    nilai_z = sorted({z for *_, z in RULE_BASE})
    axes[2].vlines(nilai_z, 0, 1, colors="firebrick", lw=3)
    axes[2].plot(nilai_z, [1] * len(nilai_z), "o", color="firebrick")
    for z in nilai_z:
        axes[2].annotate(str(z), (z, 1.03), ha="center", fontweight="bold")
    axes[2].set_ylim(0, 1.25)
    axes[2].set_xlim(0, 105)
    axes[2].set_title("Fungsi Keanggotaan Output: Kelayakan Beasiswa (Sugeno orde-0, singleton)")
    axes[2].set_xlabel("Skor kelayakan (z)")
    axes[2].grid(True, linestyle="--", alpha=0.5)

    fig.tight_layout()
    return fig


# ---------------------------------------------------------------------------
# PROGRAM UTAMA
# ---------------------------------------------------------------------------
def main():
    # Path file input boleh diberikan lewat argumen: python fuzzy_beasiswa.py data.xlsx
    nama_file = sys.argv[1] if len(sys.argv) > 1 else FILE_INPUT

    df = baca_data(nama_file)
    print(f"Membaca {len(df)} data dari: {nama_file}")

    hasil = urutkan_kandidat(df)
    top = simpan_peringkat(hasil, FILE_OUTPUT)

    print(f"\n{JUMLAH_TERPILIH} kandidat terbaik (skor kelayakan terbesar):\n")
    print(top.to_string(index=False))
    print(f"\nHasil disimpan ke: {FILE_OUTPUT}")

    try:
        fig = buat_grafik()
        fig.savefig(FILE_GRAFIK, dpi=150)
        print(f"Grafik fungsi keanggotaan disimpan ke: {FILE_GRAFIK}")
    except ImportError:
        print("matplotlib tidak terpasang: grafik dilewati (tidak memengaruhi hasil).")


if __name__ == "__main__":
    main()
