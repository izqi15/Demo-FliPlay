# FlipPlay • UAP Pemrograman Web

FlipPlay adalah katalog film dan serial. Pengunjung dapat menjelajahi katalog, pengguna yang masuk dapat menyimpan koleksi dan memberi rating, sedangkan akun creator dapat mengelola konten melalui Creator Studio.

**Development Challenge — Rating pribadi.** Pengguna dapat memberi nilai 1–5 bintang, melihat riwayat penilaian di **Rating Saya**, mengubah nilai, dan menghapus rating sendiri. Seluruh operasi memakai REST API Laravel dengan autentikasi JWT.

[Demo lokal](#demo-lokal) · [Instalasi](#instalasi-pertama) · [Cara penggunaan](#cara-penggunaan) · [API rating](#api-rating) · [Postman](#pengujian-postman) · [Status](#status-dan-kendala)

## Demo lokal

Untuk proyek yang sudah terpasang, jalankan dari folder yang memuat `artisan`. Pastikan layanan MySQL aktif jika menggunakannya.

```bash
php artisan route:clear
php artisan migrate
php artisan route:list --path=api/ratings
php artisan serve
```

Periksa bahwa keempat route rating muncul. Buka [Beranda](http://127.0.0.1:8000/) dan masuk melalui [Login](http://127.0.0.1:8000/frontend/login.html). Frontend di `public/frontend` dan API di `/api` memakai server yang sama pada port 8000. Live Server dan build frontend terpisah tidak diperlukan.

Seeder menyediakan akun user dan creator untuk pengujian lokal. Gunakan kredensial akun uji dari konfigurasi proyek masing-masing.

## Instalasi pertama

Proyek menggunakan Laravel 13, PHP 8.3 atau lebih baru yang kompatibel dengan dependensi Composer, JWT, Eloquent, serta HTML, CSS dan JavaScript dengan Fetch API. Siapkan Git, Composer, ekstensi PDO sesuai database, dan Postman.

### 1. Siapkan proyek

```bash
git clone https://github.com/izqi15/Demo-FliPlay.git
cd Demo-FliPlay
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Versi UAP memuat `app/Http/Controllers/RatingController.php` dan `public/frontend/ratings.html`. Jika kedua file belum ada, gunakan revisi yang sudah menyertakan fitur rating sebelum menjalankan demo.

### 2. Pilih database

Atur `APP_URL=http://127.0.0.1:8000` di `.env`. Simpan kredensial dan kunci aplikasi hanya di konfigurasi lokal.

- **SQLite** — Gunakan `DB_CONNECTION=sqlite` sesuai `.env.example`, lalu jalankan `touch database/database.sqlite` pada macOS atau Linux.
- **MySQL** — Buat database kosong, misalnya `flipplay`. Isi `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` sesuai server lokal.

### 3. Buat tabel dan akun contoh

```bash
php artisan config:clear
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Gunakan `--seed` untuk database baru. Pada database lama, cukup jalankan `php artisan migrate` agar data pengguna, film, dan koleksi tetap tersimpan.

## Cara penggunaan

| Fitur | Cara mencoba |
| --- | --- |
| Katalog | Buka beranda untuk melihat kartu film dan serial. Gunakan navigasi halaman jika tersedia. |
| Registrasi dan login | Pilih Register, isi nama, email baru, dan kata sandi minimal delapan karakter. Login dengan akun tersebut. |
| Koleksi Saya | Tekan **+ Koleksi** di kartu, lalu buka **Koleksi Saya**. Menghapus dari koleksi hanya melepas hubungan dengan film. |
| Rating pribadi | Pilih bintang pada kartu film di beranda. Buka **Rating Saya** untuk meninjau, mengubah, atau menghapus nilai. |
| Creator Studio | Masuk sebagai creator. Tambahkan judul unik, jenis movie atau series, dan genre. Thumbnail JPG, PNG, atau WebP maksimal 2 MB bersifat opsional. Gunakan Edit atau Hapus untuk mengelola konten. |
| Logout | Tekan Logout sebelum berpindah akun untuk mendemonstrasikan pemisahan data. |

### Demo rating dari awal sampai akhir

1. **Tambah.** Login sebagai user, pilih film yang belum dinilai, lalu tekan bintang keempat. Kartu menampilkan **4/5 · Baik**.
2. **Lihat.** Buka [Rating Saya](http://127.0.0.1:8000/frontend/ratings.html). Muat ulang halaman untuk memastikan data tersimpan.
3. **Ubah.** Tekan bintang kelima pada film yang sama. Nilai menjadi **5/5 · Sangat baik**. ID rating tetap sama.
4. **Periksa kepemilikan.** Masuk dengan akun kedua. Rating akun pertama tidak muncul. Akun kedua tetap boleh menilai film yang sama.
5. **Hapus.** Masuk kembali sebagai akun pertama, tekan **Hapus rating**, lalu konfirmasi. Film tetap tersedia di katalog dan koleksi.

| 1 ★ | 2 ★ | 3 ★ | 4 ★ | 5 ★ |
| --- | --- | --- | --- | --- |
| Sangat buruk | Buruk | Cukup | Baik | Sangat baik |

## API rating

Base URL lokal adalah `http://127.0.0.1:8000/api`. Login melalui `POST /auth/login` dengan email dan password. Untuk operasi rating, gunakan header `Authorization: Bearer <token>` dan `Accept: application/json`. Pilih **Body → raw → JSON** untuk POST dan PATCH.

| Method | Path setelah base URL | Contoh body | Hasil |
| --- | --- | --- | --- |
| GET | `/ratings` | — | 200, daftar rating akun aktif beserta data media |
| POST | `/ratings` | `{"media_id":1,"score":4}` | 201, rating baru |
| PATCH | `/ratings/{id}` | `{"score":5}` | 200, nilai diperbarui |
| DELETE | `/ratings/{id}` | — | 200, rating dihapus |

**Bedakan kedua ID.** Jika respons POST berisi `{"data":{"id":7,"media_id":1,"score":4}}`, gunakan `/ratings/7` untuk PATCH dan DELETE. Angka 1 menunjuk film, sedangkan 7 menunjuk baris rating.

### Aturan bisnis dan respons gagal

| Kondisi | Perilaku API |
| --- | --- |
| Token tidak ada atau tidak valid | 401. Middleware `auth:api` menolak permintaan. |
| Skor 0, 6, 2.5, atau string `"4"` | 422. Skor wajib berupa bilangan bulat JSON 1–5. |
| ID media tidak tersedia saat POST | 422. Validasi memeriksa keberadaan media. |
| Pengguna yang sama mengirim POST kedua untuk media yang sama | 409. Nilai lama tetap tersimpan. Gunakan PATCH untuk mengubahnya. |
| Rating tidak ditemukan atau milik akun lain | 404 pada PATCH dan DELETE. GET hanya menampilkan rating pemilik token. |

## Pengujian Postman

Impor `docs/FlipPlay-Rating.postman_collection.json` ke Postman. Jalankan **21 request sesuai urutan** dengan server Laravel aktif. Gunakan dua akun berbeda dan sisakan minimal satu film di halaman pertama yang belum dinilai kedua akun.

| Urutan | Yang diperiksa | Hasil yang diharapkan |
| --- | --- | --- |
| 01–05 | Login akun A dan B, baca daftar masing-masing, pilih media uji | Token dan ID media tersimpan otomatis |
| 06–08 | Tambah 4 bintang, lihat hasil, lalu ulangi POST | 201, 200, 409 |
| 09–13 | Tolak 6, ubah ke 5, tolak 0, pecahan, dan string | 422, 200, 422, 422, 422 |
| 14–16 | Periksa daftar B, lalu coba ubah dan hapus rating A dengan token B | 200 tanpa rating A, 404, 404 |
| 17–20 | B menilai film yang sama, kedua akun menghapus nilai uji masing-masing, lalu cek ulang | 201, 200, 200, 200 |
| 21 | Akses daftar tanpa token | 401 |

Jika langkah 05 atau 06 gagal, periksa akun dan ketersediaan film sebelum melanjutkan. Collection menggunakan variabel `base_url`, `token`, `token_b`, `media_id`, `rating_id`, dan `rating_b`. Untuk akun khusus, ubah `email`, `password`, `email_b`, dan `password_b` secara lokal. Hindari menyimpan token aktif dalam file yang dikumpulkan.

## Alur kode dan database

| Lokasi | Peran dalam fitur rating |
| --- | --- |
| `public/frontend/index.html` dan `public/frontend/ratings.html` | Menyediakan katalog dan halaman Rating Saya. |
| `public/frontend/js/ratings.js` | `draw()` membuat lima tombol. `save()` memilih POST untuk nilai baru, PATCH untuk perubahan, dan DELETE saat nilai dihapus. |
| `public/frontend/js/api.js` | `apiFetch()` memasang Bearer Token, mengirim request, dan membaca respons JSON. |
| `routes/api.php` | Mengarahkan empat endpoint ke controller melalui middleware `auth:api`. |
| `app/Http/Controllers/RatingController.php` | Memvalidasi input, menolak duplikat, dan membatasi query dengan `mine()` berdasarkan ID pengguna terautentikasi. |
| `app/Models/Rating.php` | Menyimpan data lewat Eloquent dan menghubungkan rating ke media melalui `belongsTo()`. |
| `database/migrations/2026_12_28_000001_create_ratings_table.php` | Membuat tabel, foreign key, dan batasan unik gabungan. |

Fitur ini menambah **satu tabel**, yaitu `ratings`. Kolom `user_id` merujuk ke `users.id`, `media_id` merujuk ke `media.id`, dan `score` menyimpan angka. Tabel juga memiliki `id`, `created_at`, dan `updated_at`. Label seperti “Baik” dihasilkan frontend dari angka tersebut.

Controller mengambil pemilik dari `$request->user()->id`. Saat POST, `firstOrCreate()` mencari pasangan pengguna dan media. Jika pasangan sudah ada, controller mengembalikan 409. Database juga menerapkan `unique(['user_id', 'media_id'])`. Saat PATCH atau DELETE, `mine()->findOrFail()` mencari rating hanya dalam data pengguna aktif.

Untuk memeriksa hasil demo di phpMyAdmin, buka tabel `ratings` setelah setiap aksi atau jalankan kueri berikut.

```sql
SELECT r.id, u.name, m.title, r.score, r.updated_at
FROM ratings AS r
JOIN users AS u ON u.id = r.user_id
JOIN media AS m ON m.id = r.media_id
ORDER BY r.updated_at DESC;
```

## Status dan kendala

Keempat operasi rating tersedia pada implementasi UAP. Pengujian simulasi frontend mencakup tambah, tampil, ubah, hapus, dan label nilai. Pengujian langsung terhadap Laravel dan database lokal, termasuk 21 request Postman, masih perlu dikonfirmasi. Tabel pengujian di atas memuat hasil yang diharapkan.

Jika menu tidak muncul, pastikan pengguna sudah login dan lakukan muat ulang paksa. Jika route belum terdaftar, jalankan `php artisan route:clear` lalu periksa `php artisan route:list --path=api/ratings`. Jika tabel belum tersedia, periksa koneksi di `.env` dan jalankan `php artisan migrate`.

Dokumentasi lain tersedia di [referensi API FlipPlay](docs/API.md) dan [koleksi Postman utama](docs/FlipPlay.postman_collection.json).
