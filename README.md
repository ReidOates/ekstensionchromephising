# Deteksi dan Blocking Phishing (Extension + Naive Bayes + LLM)

## Menjalankan
1. Cek `python --version`. Harus 3.12 atau lebih baru.
2. Buka folder ini di VS Code, buka Terminal, jalankan `pip install -r requirements.txt`.
3. Buat API key di https://aistudio.google.com (menu "Get API key"). Simpan ke file `api_key.txt` di folder ini.
4. Jalankan `python test_server.py`. Harus muncul `semua tes lolos`.
5. Jalankan `python server.py`. Biarkan terminal ini terbuka.
6. Di Chrome buka `chrome://extensions`, nyalakan Developer mode, klik Load unpacked, pilih folder `extension`.
7. Buka terminal kedua, jalankan `python -m http.server 8000 -d uji`, lalu buka http://127.0.0.1:8000/palsu.html

Kalau berhasil: tirai "Memeriksa..." muncul, lalu halaman blokir merah.

## Alur
1. `content.js` mengambil judul, teks, dan form halaman.
2. Server menghitung skor Naive Bayes dari URL.
3. Domain di `allowlist.txt` langsung lolos.
4. Skor >= ambang, atau ada form password: isi halaman dianalisis LLM.
5. LLM menyatakan phishing: halaman diblokir. LLM gagal: blokir hanya jika skor >= ambang.

## Hasil model (data uji, ambang 0,797)
Precision phishing 0,942, recall 0,821, akurasi 0,960. Cocokkan dengan output notebook kamu sendiri.

## Keterbatasan
- Halaman sempat termuat sebelum diperiksa (pemeriksaan terjadi setelah halaman selesai dimuat).
- Skor NB rendah tanpa form password tidak dikirim ke LLM.
- Server mati: tidak ada perlindungan, ikon extension menampilkan `OFF`.
- Form yang muncul belakangan (aplikasi satu halaman) dan iframe tidak diperiksa.
- Teks halaman dapat mencoba menipu LLM (prompt injection).
- Allowlist kecil dan manual. Situs di luar daftar bisa salah blokir.
- Dataset lama, label `bad` juga mencakup malware.

## Privasi
Teks halaman yang dicurigai, atau yang punya form password, dikirim ke Google Gemini.
Pada tier gratis, Google dapat memakai data itu untuk meningkatkan produknya.
Jangan aktifkan extension saat membuka akun atau data pribadi. Jangan bagikan `api_key.txt`.
