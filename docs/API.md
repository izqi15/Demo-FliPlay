# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://localhost:8000/api`. Kirim header `Accept: application/json`.
Endpoint ber-Auth memakai header `Authorization: Bearer <token>` (JWT dari login).

| Method | Endpoint | Auth | Role | Deskripsi |
|--------|----------|------|------|-----------|
| POST | /api/auth/register | Tidak | - | Daftar akun baru (role default `user`). Body: `name`, `email`, `password` (min. 8). Respons 201: `message`, `user` |
| POST | /api/auth/login | Tidak | - | Login. Body: `email`, `password`. Respons: `message`, `user` (termasuk `role`), `token`. 401 jika salah |
| GET | /api/auth/me | Ya (Bearer) | semua | Profil pengguna yang login (`user`) |
| POST | /api/auth/logout | Ya (Bearer) | semua | Logout, token tidak berlaku lagi |
| GET | /api/media | Tidak | - | Katalog media, paginasi 10/halaman. Query: `page`, `search` |
| GET | /api/media/{id} | Tidak | - | Detail media beserta daftar user pemilik koleksi |
| GET | /api/creator/media | Ya (Bearer) | creator | Daftar media di Creator Studio |
| POST | /api/creator/media | Ya (Bearer) | creator | Tambah media (`multipart/form-data`): `title`, `type` (movie/series), `genre`, `release_year`, `description`, `thumbnail` (file gambar, maks 2 MB). Respons 201 |
| GET | /api/creator/media/{id} | Ya (Bearer) | creator | Detail media |
| PATCH | /api/creator/media/{id} | Ya (Bearer) | creator | Ubah media. Dari browser: kirim `POST` dengan field `_method=PATCH` (file thumbnail opsional) |
| DELETE | /api/creator/media/{id} | Ya (Bearer) | creator | Hapus media (file thumbnail ikut terhapus) |
| GET | /api/users | Ya (Bearer) | semua | Daftar user |
| GET | /api/users/{id} | Ya (Bearer) | semua | Detail user beserta koleksi |
| GET | /api/users/{id}/collection | Ya (Bearer) | semua | Koleksi media milik user |
| POST | /api/users/{id}/collection | Ya (Bearer) | semua | Tambah media ke koleksi. Body: `media_id` |
| DELETE | /api/users/{id}/collection/{media} | Ya (Bearer) | semua | Hapus media dari koleksi |

## Kode Status
| Status | Arti | Perilaku frontend |
|--------|------|-------------------|
| 401 | Token tidak ada, kedaluwarsa, atau sudah logout | Sesi dihapus, kembali ke login dengan pesan |
| 403 | Role bukan `creator` (`{"message":"Forbidden"}`) | Pesan akses ditolak, halaman tidak crash |
| 404 | Data tidak ditemukan | Pesan, daftar dimuat ulang |
| 422 | Validasi gagal (`errors` per field) | Pesan tampil di bawah tiap field |
