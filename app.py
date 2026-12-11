"""
Antarmuka Streamlit untuk sistem fuzzy seleksi beasiswa UKT (Kelompok 14).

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
st.caption("Tugas Besar Kecerdasan Buatan - Kelompok 14 (Kasus 2)")

tab_peringkat, tab_hitung, tab_desain = st.tabs(
    ["Peringkat 10 Terbaik", "Hitung Satu Kandidat", "Desain Sistem"]
)

# ---------------------------------------------------------------- Peringkat
with tab_peringkat:
    file_unggah = st.file_uploader("Unggah beasiswa_ukt.xlsx (opsional)", type=["xlsx"])
    if file_unggah is not None:
        df = pd.read_excel(file_unggah)
        df.columns = [str(c).strip() for c in df.columns]
    elif os.path.exists(fz.FILE_INPUT):
        df = fz.baca_data(fz.FILE_INPUT)
        st.info(f"Memakai {fz.FILE_INPUT} bawaan repo.")
    else:
        st.warning("Unggah file beasiswa_ukt.xlsx untuk memulai.")
        st.stop()

    hasil = fz.urutkan_kandidat(df)
    top = hasil.head(fz.JUMLAH_TERPILIH).copy()
    top.insert(0, "Peringkat", range(1, len(top) + 1))
    st.dataframe(top, hide_index=True)

    buffer = io.BytesIO()
    top.to_excel(buffer, index=False)
    st.download_button(
        "Unduh peringkat.xlsx",
        data=buffer.getvalue(),
        file_name="peringkat.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
    with st.expander("Lihat skor seluruh pendaftar"):
        st.dataframe(hasil, hide_index=True)

# ------------------------------------------------------------ Satu kandidat
with tab_hitung:
    kol1, kol2 = st.columns(2)
    ipk = kol1.number_input("IPK", 0.0, 4.0, 3.50, 0.01)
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
        st.dataframe(pd.DataFrame(aktif).round(4), hide_index=True)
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
    )
