"""
Antarmuka Streamlit untuk sistem fuzzy seleksi beasiswa UKT.

Seluruh logika fuzzy ada di fuzzy_beasiswa.py; file ini hanya tampilan.
Jalankan lokal:  streamlit run app.py
"""

import io
import os

import pandas as pd
import streamlit as st

import fuzzy_beasiswa as fz

st.set_page_config(page_title="Fuzzy Seleksi Beasiswa UKT", layout="wide")
st.title("Seleksi Beasiswa UKT dengan Fuzzy Sugeno")
st.caption("Sistem Pendukung Keputusan Kelayakan Beasiswa UKT (Tugas Besar Kecerdasan Buatan - Kelompok 14)")

TEMPLATE_DF = pd.DataFrame(
    [
        {"ID": "M01", "IPK": 3.64, "Penghasilan orang tua (juta rupiah/bulan)": 4.9},
        {"ID": "M02", "IPK": 2.99, "Penghasilan orang tua (juta rupiah/bulan)": 15.9},
        {"ID": "M03", "IPK": 3.90, "Penghasilan orang tua (juta rupiah/bulan)": 3.3},
    ]
)

with st.expander("Panduan Penggunaan & Format Data (Excel / CSV)", expanded=True):
    st.markdown(
        """
Aplikasi ini menghitung skor kelayakan penerima beasiswa UKT berdasarkan **IPK** dan **Penghasilan Orang Tua** menggunakan metode **Fuzzy Sugeno Orde-0**.

**Cara Memasukkan Data Sendiri:**
1. Siapkan file **Excel (`.xlsx`)** atau **CSV (`.csv`, pemisah koma)** berisi **3 kolom berurutan**:
   - **Kolom 1 — `ID`**: identitas atau nama pendaftar (teks, contoh: `M01` atau `Budi`).
   - **Kolom 2 — `IPK`**: nilai indeks prestasi skala `0.00` sampai `4.00` (gunakan tanda titik `.` untuk desimal pada CSV, contoh: `3.64`).
   - **Kolom 3 — `Penghasilan orang tua (juta rupiah/bulan)`**: penghasilan dalam satuan **juta rupiah per bulan** (contoh: Rp 2.500.000 ditulis `2.5`).
2. Jika terdapat **skor yang sama**, sistem otomatis memprioritaskan **penghasilan orang tua lebih kecil**, lalu **IPK lebih tinggi**.
3. Gunakan tab **Hitung Satu Kandidat** jika ingin mengecek skor satu mahasiswa secara langsung tanpa mengunggah file.
        """
    )

    col_contoh, col_tpl = st.columns([2, 1])
    with col_contoh:
        st.markdown("**Contoh Format Isi File `.csv`:**")
        st.code(
            "ID,IPK,Penghasilan orang tua (juta rupiah/bulan)\n"
            "M01,3.64,4.9\n"
            "M02,2.99,15.9\n"
            "M03,3.90,3.3",
            language="csv",
        )
    with col_tpl:
        st.markdown("**Unduh Template Kosong/Contoh:**")
        st.download_button(
            "Unduh Template CSV",
            data=TEMPLATE_DF.to_csv(index=False).encode("utf-8"),
            file_name="template_beasiswa_ukt.csv",
            mime="text/csv",
            use_container_width=True,
        )
        buf_tpl = io.BytesIO()
        TEMPLATE_DF.to_excel(buf_tpl, index=False, engine="openpyxl")
        st.download_button(
            "Unduh Template Excel (.xlsx)",
            data=buf_tpl.getvalue(),
            file_name="template_beasiswa_ukt.xlsx",
            mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            use_container_width=True,
        )

tab_peringkat, tab_hitung, tab_desain = st.tabs(
    ["Peringkat Terbaik", "Hitung Satu Kandidat", "Desain Sistem"]
)

# ---------------------------------------------------------------- Peringkat
with tab_peringkat:
    file_unggah = st.file_uploader(
        "Unggah data pendaftar (.xlsx atau .csv) — kosongkan untuk memakai data contoh bawaan",
        type=["xlsx", "csv"],
    )
    if file_unggah is not None:
        try:
            if file_unggah.name.lower().endswith(".csv"):
                df = pd.read_csv(file_unggah)
            else:
                df = pd.read_excel(file_unggah)
            df.columns = [str(c).strip() for c in df.columns]
            if df.shape[1] < 3:
                st.error("File harus memiliki minimal 3 kolom berurutan: ID, IPK, Penghasilan orang tua.")
                st.stop()
            # Validasi kolom angka pada IPK dan Penghasilan
            df.iloc[:, 1] = pd.to_numeric(df.iloc[:, 1], errors="raise")
            df.iloc[:, 2] = pd.to_numeric(df.iloc[:, 2], errors="raise")
        except Exception as exc:
            st.error(
                f"Format file belum sesuai ({exc}). Pastikan file memiliki 3 kolom (ID, IPK, Penghasilan) "
                "dengan nilai angka yang valid pada kolom ke-2 dan ke-3."
            )
            st.stop()
    elif os.path.exists(fz.FILE_INPUT):
        df = fz.baca_data(fz.FILE_INPUT)
        st.info(f"Sedang menampilkan hasil dari dataset contoh bawaan (`{fz.FILE_INPUT}`, {len(df)} data).")
    else:
        st.warning("Unggah file `.xlsx` atau `.csv` untuk memulai perhitungan.")
        st.stop()

    kuota_default = min(fz.JUMLAH_TERPILIH, len(df))
    kuota = st.number_input(
        "Jumlah kandidat terbaik yang dipilih (kuota)",
        min_value=1,
        max_value=len(df),
        value=kuota_default,
        step=1,
        help="Default 10 kandidat sesuai ketentuan kasus seleksi beasiswa.",
    )

    hasil = fz.urutkan_kandidat(df)
    top = hasil.head(int(kuota)).copy()
    top.insert(0, "Peringkat", range(1, len(top) + 1))
    st.dataframe(top, hide_index=True, use_container_width=True)

    col_dl1, col_dl2 = st.columns(2)
    buffer = io.BytesIO()
    top.to_excel(buffer, index=False, engine="openpyxl")
    col_dl1.download_button(
        "Unduh peringkat.xlsx",
        data=buffer.getvalue(),
        file_name="peringkat.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        use_container_width=True,
    )
    col_dl2.download_button(
        "Unduh peringkat.csv",
        data=top.to_csv(index=False).encode("utf-8"),
        file_name="peringkat.csv",
        mime="text/csv",
        use_container_width=True,
    )
    with st.expander(f"Lihat skor seluruh pendaftar ({len(hasil)} data)"):
        st.dataframe(hasil, hide_index=True, use_container_width=True)

# ------------------------------------------------------------ Satu kandidat
with tab_hitung:
    st.info(
        "Masukkan **IPK** (`0.00–4.00`) dan **Penghasilan orang tua** dalam **juta rupiah/bulan** "
        "(contoh: Rp 3.000.000/bulan diisi `3.0`)."
    )
    kol1, kol2 = st.columns(2)
    ipk = kol1.number_input("IPK (skala 0.00 – 4.00)", 0.0, 4.0, 3.50, 0.01)
    inc = kol2.number_input("Penghasilan orang tua (juta Rp/bulan)", 0.0, 50.0, 3.0, 0.1)

    fuzz = fz.fuzzification(ipk, inc)
    aktif = fz.inferensi(fuzz)
    skor = fz.defuzzification(aktif)

    st.metric("Skor kelayakan", f"{skor:.4f}")
    st.write("**Fuzzification**")
    st.dataframe(
        pd.DataFrame(fuzz).rename(columns={"ipk": "mu IPK", "penghasilan": "mu Penghasilan"}).round(4),
    )
    st.write("**Rule aktif (inferensi)**")
    if aktif:
        st.dataframe(pd.DataFrame(aktif).round(4), hide_index=True, use_container_width=True)
    else:
        st.write("Tidak ada rule aktif.")

# ------------------------------------------------------------------- Desain
with tab_desain:
    st.pyplot(fz.buat_grafik())
    st.write("**Rule base**")
    st.dataframe(
        pd.DataFrame(
            fz.RULE_BASE,
            columns=["IPK", "Penghasilan", "Kategori output", "Singleton (z)"],
        ),
        hide_index=True,
        use_container_width=True,
    )
