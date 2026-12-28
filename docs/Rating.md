# Rating pribadi di FlipPlay

Login, buka beranda, lalu tekan 1–5 bintang pada kartu. Buka **Rating Saya** untuk melihat daftar. Tekan bintang lain untuk mengubah nilai. Tekan **Hapus rating** dan konfirmasi untuk menghapus nilai tanpa menghapus film atau koleksi.

## Pemasangan dan demo

Untuk proyek yang sudah berjalan, jalankan `php artisan migrate`, `php artisan route:clear` lalu `php artisan serve`. Buka http://127.0.0.1:8000/frontend/index.html dan muat ulang dengan Cmd+Shift+R. Jangan gunakan migrate:fresh karena menghapus data lama.

Impor [koleksi uji](FlipPlay-Rating.postman_collection.json) ke Postman. Jalankan berurutan dengan dua akun demo berbeda (user dan creator) yang punya setidaknya satu media belum dinilai keduanya di halaman pertama. Jika tidak ada, gunakan akun baru lewat variabel email dan password. Login menyimpan token, GET media memilih ID film, POST rating menyimpan ID rating. Bila langkah 05 atau 06 gagal, hentikan dan cek data sebelum melanjutkan. Semua endpoint rating menggunakan Accept application/json dan Bearer JWT.

| Metode | Endpoint | Isi JSON | Respons |
| --- | --- | --- | --- |
| GET | /api/ratings | — | 200, daftar sendiri |
| POST | /api/ratings | {"media_id":3,"score":4} | 201, rating baru |
| PATCH | /api/ratings/{id} | {"score":5} | 200, rating diubah |
| DELETE | /api/ratings/{id} | — | 200, rating dihapus |

Kirim score sebagai bilangan bulat JSON 1–5 tanpa tanda kutip. Angka 3 hanya contoh. Pada PATCH dan DELETE gunakan id rating dari respons POST, bukan media_id. Tanpa token mendapat 401, rating milik akun lain atau tidak ditemukan 404, duplikat 409, input tidak valid 422.

## Penjelasan untuk asisten

1. Di public/frontend/js/ratings.js, mountCards memasang tombol setelah kartu terbentuk. MutationObserver mendeteksi saat kartu diganti oleh pencarian atau pagination. Map menyimpan pasangan ID film dan rating untuk menentukan apakah perlu POST atau PATCH.
2. save mengirim nilai lewat apiFetch di js/api.js yang memasang token. GET /ratings mengisi kembali daftar setelah refresh. Tombol hapus mengirim DELETE.
3. routes/api.php memakai auth:api untuk keempat endpoint. RatingController mengambil ID pemilik dari request terautentikasi. mine membatasi query ke user aktif sebelum findOrFail mencari ID rating.
4. app/Models/Rating.php memakai belongsTo karena satu rating merujuk ke satu media. with('media') memuat data film untuk daftar pribadi tanpa query terpisah per kartu.
5. Di phpMyAdmin buka tabel ratings. id adalah ID rating, user_id pemilik, media_id film, score jumlah bintang. Unique gabungan menjaga satu rating per pengguna untuk setiap film. firstOrCreate mengembalikan baris lama bila ada, sehingga duplikat ditolak tanpa menimpa skor.
6. Untuk membuktikan pemisahan akun, beri rating di akun pertama, login akun kedua lalu cek Rating Saya. Film yang sama boleh diberi nilai berbeda. Menghapus rating hanya menghapus baris ratings.

Keempat operasi telah diimplementasikan. Pengujian Laravel dan Postman dengan database lokal masih perlu dijalankan.
