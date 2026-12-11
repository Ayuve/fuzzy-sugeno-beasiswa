# Sistem Seleksi Beasiswa UKT Berbasis Fuzzy Logic (Sugeno Orde-0)

## Latar Belakang & Urgensi (Use Case)
Dalam proses seleksi penerima beasiswa UKT dengan kuota terbatas (memilih **10 penerima terbaik dari 50 pendaftar**), keputusan sering kali sulit ditentukan secara adil jika hanya menggunakan aturan kaku (*crisp threshold*), misalnya *"IPK minimal 3,50 dan penghasilan maksimal 2 juta"*. Aturan hitam-putih seperti ini berisiko menggugurkan mahasiswa dengan penghasilan keluarga sangat rendah hanya karena selisih IPK tipis, atau sebaliknya meloloskan kandidat yang secara ekonomi sebenarnya lebih mampu.

**Logika Fuzzy** hadir untuk mengatasi ketidakpastian dan batas kabur tersebut. Alih-alih menilai secara biner (layak/tidak layak), sistem ini mengevaluasi dua kriteria utama—**prestasi akademik (IPK)** dan **kondisi ekonomi (penghasilan orang tua per bulan)**—secara bergradasi untuk menghasilkan **skor kelayakan** yang konsisten, objektif, dan mudah dijelaskan (*explainable*).

---

## Ringkasan Metode
Seluruh proses sistem inferensi fuzzy ditulis manual menggunakan Python (tanpa library fuzzy eksternal):
1. **Fuzzification**: Memetakan nilai tegas `IPK` dan `Penghasilan orang tua (juta rupiah/bulan)` ke tiga himpunan fuzzy (`Rendah`, `Sedang`, `Tinggi`) menggunakan kurva trapesium bahu kiri/kanan dan segitiga yang batasnya disesuaikan dengan sebaran kuartil data.
2. **Inferensi**: Mengevaluasi **9 aturan `IF–THEN`** dengan operator `AND` (`min`).
3. **Defuzzification**: Menggunakan metode **Sugeno Orde-0 (*Weighted Average*)** dengan output *singleton* pada skala `10–95` untuk mendapatkan skor kelayakan akhir.
4. **Pemeringkatan & Tie-Breaker**: Mengurutkan 10 kandidat dengan skor kelayakan terbesar. Jika skor sama, diprioritaskan pendaftar dengan **penghasilan orang tua lebih kecil**, lalu **IPK lebih tinggi**.

---

## Struktur Repository
- `fuzzy_beasiswa.py` — Program utama (CLI) dengan 5 fungsi modular: `baca_data`, `fuzzification`, `inferensi`, `defuzzification`, dan `simpan_peringkat`.
- `app.py` — Antarmuka web interaktif berbasis **Streamlit** (menampilkan 10 kandidat terbaik + unduh `peringkat.xlsx`, simulasi hitung satu kandidat, dan visualisasi desain sistem).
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

### 3. Menjalankan Antarmuka Web Streamlit
```bash
streamlit run app.py
```
