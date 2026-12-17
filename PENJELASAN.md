# Aplikasi Alveric Hotel - UPRAK Security Basis Data (MD5 & Hash)

## Cara menjalankan (Laragon + Next.js)
1. Laragon -> **Start All**
2. HeidiSQL -> import `database.sql` (lewati jika database sudah ada)
3. Di terminal folder proyek: `npm install` (perlu internet, sekali saja), lalu `npm run dev`
4. Buka `http://localhost:3000`
5. Login: `admin / admin123`, `petugas / petugas123`, atau `manager / manager123`

## Hak akses (3 role)
- **admin**: tambah, edit, hapus kamar; melihat dan menghapus pembayaran
- **petugas**: melihat kamar, mengubah status kamar, dan **menginput pembayaran**
- **manager**: hanya melihat data kamar, dashboard, dan riwayat pembayaran

## Fitur tambahan: Pembayaran
Menu Pembayaran mencatat nama tamu, kamar, jumlah, metode (tunai/transfer/kartu), dan petugas. Tabel `pembayaran` ada di `database.sql`. Total pembayaran tampil di dashboard.

## Penjelasan singkat MD5 dan hash
- **Hash** = proses mengubah data (password) menjadi deretan karakter tetap. Hash tidak bisa dikembalikan ke teks asal.
- **MD5** = algoritma hash yang menghasilkan 32 karakter heksadesimal.
- **Penyimpanan:** saat tabel dibuat, password disimpan lewat `MD5('admin123')` sehingga kolom `password` berisi hash, bukan plaintext.
- **Login (`app/login/page.js`):** password yang diketik di-hash dengan fungsi `md5()`, lalu dicocokkan dengan hash di database.
- **Risiko plaintext:** jika database bocor, semua password langsung terbaca.
- **Catatan:** MD5 hanya untuk demonstrasi. Aplikasi nyata memakai Argon2id, bcrypt, atau scrypt.

## Pengujian keamanan database (password bukan plaintext)
1. Buka HeidiSQL (atau phpMyAdmin) -> database `hotel_uprak` -> tabel `users` -> tab **Data**.
2. Kolom `password` berisi 32 karakter hash, contoh admin: `0192023a7bbd73250516f069df18b500`. Tidak ada tulisan `admin123`.
3. Bandingkan password asli dengan hash lewat query:
   `SELECT username, password, MD5('admin123') AS hash_dari_password_asli FROM users WHERE username='admin';`
   Kedua hash sama, sehingga login bisa memeriksa kecocokan tanpa menyimpan password asli.
