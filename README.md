# ScholarRank — Sistem Seleksi Beasiswa UKT Berbasis Fuzzy Logic (Sugeno Orde-0)

> **Demo Web Interaktif (Vercel):** https://scholarrank-fuzzy.vercel.app/

## Latar Belakang & Urgensi (Use Case)
Dalam proses seleksi penerima beasiswa UKT dengan kuota terbatas (memilih **10 penerima terbaik dari 50 pendaftar**), keputusan sering kali sulit ditentukan secara adil jika hanya menggunakan aturan kaku (*crisp threshold*), misalnya *"IPK minimal 3,50 dan penghasilan maksimal 2 juta"*. Aturan hitam-putih seperti ini berisiko menggugurkan mahasiswa dengan penghasilan keluarga sangat rendah hanya karena selisih IPK tipis, atau sebaliknya meloloskan kandidat yang secara ekonomi sebenarnya lebih mampu.

**Logika Fuzzy** hadir untuk mengatasi ketidakpastian dan batas kabur tersebut. Alih-alih menilai secara biner (layak/tidak layak), sistem ini mengevaluasi dua kriteria utama—**prestasi akademik (IPK)** dan **kondisi ekonomi (penghasilan orang tua per bulan)**—secara bergradasi untuk menghasilkan **skor kelayakan** yang konsisten, objektif, dan mudah dijelaskan (*explainable*).

---

## Ringkasan Metode & Desain Fuzzy
Seluruh proses sistem inferensi fuzzy ditulis manual menggunakan Python (tanpa library fuzzy eksternal):
1. **Fuzzification**: Memetakan nilai tegas `IPK` dan `Penghasilan orang tua (juta rupiah/bulan)` ke tiga himpunan fuzzy (`Rendah`, `Sedang`, `Tinggi`) menggunakan kurva trapesium bahu kiri/kanan dan segitiga yang batasnya disesuaikan dengan sebaran kuartil 50 data (`IPK`: min `2,68`, Q1 `3,04`, median `3,19`, Q3 `3,71`, max `3,99`; `Penghasilan`: min `1,4`, Q1 `2,48`, median `6,55`, Q3 `11,65`, max `16,5` jt/bln).
2. **Inferensi**: Mengevaluasi **9 aturan `IF–THEN`** dengan operator `AND` (`min`).
3. **Defuzzification**: Menggunakan metode **Sugeno Orde-0 (*Weighted Average*)** dengan output *singleton* pada skala `10–95` untuk mendapatkan skor kelayakan akhir.
4. **Pemeringkatan & Tie-Breaker**: Mengurutkan 10 kandidat dengan skor kelayakan terbesar. Jika skor sama, diprioritaskan pendaftar dengan **penghasilan orang tua lebih kecil**, lalu **IPK lebih tinggi**.

### Visualisasi Fungsi Keanggotaan Input & Output
![Grafik Fungsi Keanggotaan Input dan Output](grafik_fungsi_keanggotaan.png)

### Rule Base (`IF–THEN`)
| IPK \ Penghasilan | Rendah | Sedang | Tinggi |
|---|---|---|---|
| **Tinggi** | Sangat Layak (`95`) | Layak (`75`) | Dipertimbangkan (`45`) |
| **Sedang** | Layak Tinggi (`80`) | Cukup (`55`) | Tidak Layak (`25`) |
| **Rendah** | Dipertimbangkan (`50`) | Tidak Layak (`25`) | Sangat Tidak Layak (`10`) |

---

## Hasil & Analisis Seleksi (Top 10)

| Peringkat | ID | IPK | Penghasilan Orang Tua (jt/bln) | Skor Kelayakan |
|---:|:---:|---:|---:|---:|
| 1 | M42 | 3,90 | 1,4 | 95,0000 |
| 2 | M49 | 3,82 | 1,5 | 95,0000 |
| 3 | M24 | 3,86 | 1,7 | 95,0000 |
| 4 | M41 | 3,94 | 2,0 | 95,0000 |
| 5 | M46 | 3,92 | 2,4 | 94,0133 |
| 6 | M03 | 3,90 | 3,3 | 89,2636 |
| 7 | M12 | 3,59 | 2,3 | 85,0120 |
| 8 | M37 | 3,22 | 1,7 | 80,0000 |
| 9 | M18 | 3,16 | 2,2 | 80,0000 |
| 10 | M11 | 3,16 | 2,5 | 77,8379 |

**Analisis Singkat:**
- Seluruh 10 kandidat terpilih berasal dari kelompok berpenghasilan rendah (`1,4–3,3` juta/bulan, di bawah median `6,55` juta) dengan IPK `Tinggi` atau `Sedang`. Kandidat dengan IPK sangat tinggi tetapi berpenghasilan tinggi seperti `M48` (`IPK 3,99`, penghasilan `11,6` juta) tersaring keluar karena tergolong mampu secara ekonomi.
- **Penerapan *Tie-Breaker*:** Empat kandidat pada peringkat 1–4 (`M42`, `M49`, `M24`, `M41`) memperoleh skor identik `95,0000`, lalu diurutkan berdasarkan penghasilan orang tua terkecil (`1,4 < 1,5 < 1,7 < 2,0`). Hal yang sama berlaku pada `M37` dan `M18` di peringkat 8–9 dengan skor `80,0000` (`1,7 < 2,2`).

---

## Struktur Repository
- `web/` — Antarmuka web interaktif (**ScholarRank**) berbasis **Next.js & TypeScript** dengan logika Sugeno Orde-0 manual, unggah/unduh `.xlsx` & `.csv`, kalkulator satu kandidat, serta 3 grafik fungsi keanggotaan.
- `fuzzy_beasiswa.py` — Program utama (CLI) dengan 5 fungsi modular: `baca_data`, `fuzzification`, `inferensi`, `defuzzification`, dan `simpan_peringkat`.
- `app.py` — Antarmuka web alternatif berbasis **Streamlit**.
- `beasiswa_ukt.xlsx` — Dataset input (50 pendaftar: `ID`, `IPK`, `Penghasilan orang tua`).
- `peringkat.xlsx` — Hasil keluaran 10 kandidat terbaik.
- `grafik_fungsi_keanggotaan.png` — Grafik fungsi keanggotaan input dan output singleton.
- `fuzzy_beasiswa_kelompok14.ipynb` — Notebook eksplorasi dan verifikasi perhitungan manual.
- `requirements.txt` — Daftar dependensi Python.
- `Readme.txt` — Panduan ringkas eksekusi program utama.

---

## Cara Menjalankan

### 1. Persiapan
Pastikan Python 3.9+ sudah terpasang, lalu instal dependensi:
```bash
pip install -r requirements.txt
```

### 2. Menjalankan Program Utama (Terminal / CLI)
Letakkan `fuzzy_beasiswa.py` dan `beasiswa_ukt.xlsx` pada folder yang sama, lalu jalankan:
```bash
python fuzzy_beasiswa.py
```
Program akan menampilkan 10 kandidat terbaik di terminal serta menyimpan hasil ke `peringkat.xlsx` dan grafik keanggotaan ke `grafik_fungsi_keanggotaan.png`.

### 3. Menjalankan Antarmuka Web (Next.js / ScholarRank)
Dapat diakses langsung secara online melalui:
https://scholarrank-fuzzy.vercel.app/

Atau jalankan secara lokal:
```bash
cd web
npm install
npm run dev
```

*(Versi alternatif berbasis Streamlit juga dapat dijalankan lokal melalui `streamlit run app.py`.)*
