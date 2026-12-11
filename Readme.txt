TUGAS BESAR SUBCLO-2 (REASONING): FUZZY SYSTEMS
Kasus 2 - Seleksi Beasiswa UKT | Kelompok 14
Mata Kuliah Kecerdasan Buatan - S1 Sains Data, Telkom University Purwokerto

Anggota:
- Carrissa Asti Widya Artanti (109102500006)
- Eky Ayu Veriska (109102530003)

ISI FOLDER
- fuzzy_beasiswa.py : program utama (fuzzification, inferensi, defuzzification
                      ditulis manual tanpa library fuzzy)
- beasiswa_ukt.xlsx : data input (50 pendaftar: ID, IPK, Penghasilan orang tua)
- peringkat.xlsx    : output 10 kandidat terbaik (dibuat oleh program)
- app.py            : antarmuka Streamlit (opsional, bukan bagian program utama)
- requirements.txt  : daftar library

PERSIAPAN
Python 3.9 atau lebih baru, lalu pasang library:
    pip install pandas openpyxl matplotlib
(pandas dan openpyxl dipakai hanya untuk baca/tulis Excel; matplotlib
opsional, hanya untuk grafik.)

CARA MENJALANKAN PROGRAM UTAMA
1. Letakkan fuzzy_beasiswa.py dan beasiswa_ukt.xlsx di folder yang sama.
2. Buka terminal di folder tersebut, jalankan:
       python fuzzy_beasiswa.py
   atau dengan path file data lain:
       python fuzzy_beasiswa.py D:\data\beasiswa_ukt.xlsx
3. Program menampilkan 10 kandidat terbaik di layar dan menyimpannya ke
   peringkat.xlsx (juga grafik_fungsi_keanggotaan.png jika matplotlib ada).

STRUKTUR FUNGSI (fuzzy_beasiswa.py)
1. baca_data(nama_file)             : membaca data dari Excel
2. fuzzification(ipk, penghasilan)  : nilai tegas -> derajat keanggotaan
3. inferensi(hasil_fuzzifikasi)     : evaluasi 9 rule, AND = min
4. defuzzification(aturan_aktif)    : Sugeno orde-0 (weighted average)
5. simpan_peringkat(hasil, file)    : simpan 10 teratas ke peringkat.xlsx

ATURAN URUTAN
Skor kelayakan terbesar = peringkat terbaik. Jika skor sama: penghasilan
orang tua lebih kecil diutamakan, lalu IPK lebih tinggi.

MENJALANKAN ANTARMUKA STREAMLIT (OPSIONAL)
    pip install streamlit
    streamlit run app.py
