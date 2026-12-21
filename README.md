# FlipPlay

REST API **Laravel** (autentikasi JWT, role `user`/`creator`, upload thumbnail) dengan frontend **JavaScript murni**.
Pengguna dapat register/login dan melihat katalog; **creator** mengelola konten (tambah, ubah, hapus, upload thumbnail) di **Creator Studio**.

## Teknologi
Laravel, JWT (`php-open-source-saver/jwt-auth`), SQLite/MySQL, HTML + CSS + JavaScript (fetch API).

## Struktur Folder
```
app/, routes/, database/, config/   Backend Laravel (database/seeders: akun demo)
frontend/                           Frontend (tanpa build tool)
├── index.html                      Halaman utama (katalog)
├── login.html, register.html
├── creator.html                    Creator Studio (route guard: hanya role creator)
├── css/style.css
└── js/
    ├── config.js                   Base URL API + endpoint + nama field (terpusat)
    ├── api.js                      apiFetch: token, base URL, error, 401 global
    ├── auth.js                     Simpan token/role, route guard, menu per role, logout
    └── ui.js, home.js, creator.js, login.js, register.js
docs/
├── API.md                          Dokumentasi endpoint
└── FlipPlay.postman_collection.json
.env.example
```

## Instalasi & Menjalankan Backend
1. Clone repository, lalu `composer install`
2. `cp .env.example .env`
3. `php artisan key:generate`
4. `php artisan jwt:secret`
5. `php artisan migrate --seed` (sekaligus membuat akun demo user dan creator)
6. `php artisan storage:link` (agar thumbnail dapat diakses lewat URL)
7. `php artisan serve` → http://localhost:8000

Jika memakai MySQL, atur `DB_*` di `.env`. CORS diatur lewat `CORS_ALLOWED_ORIGINS` di `.env`
(default: `http://127.0.0.1:5500`, alamat Live Server); jalankan `php artisan config:clear` setelah mengubahnya.

## Menjalankan Frontend
Buka folder `frontend` dengan **Live Server** (VS Code, port 5500), atau:
```
cd frontend
npx serve -l 5500
```
Alamat API diatur di `frontend/js/config.js` (`API_BASE_URL`, default `http://localhost:8000/api`).
Jika port frontend bukan 5500, tambahkan origin-nya ke `CORS_ALLOWED_ORIGINS`.

## Akun Demo
| Role | Email | Password |
|------|-------|----------|
| creator | `creator@flipplay.test` | `creator12345` |
| user | `user@flipplay.test` | `user12345` |

Akun `user` baru juga bisa dibuat lewat halaman Register (password min. 8 karakter, role otomatis `user`).

## Dokumentasi Endpoint & Pengujian
- Daftar endpoint: [docs/API.md](docs/API.md)
- Import `docs/FlipPlay.postman_collection.json` ke Postman, jalankan **Login (creator)** dulu; token tersimpan otomatis di variabel `token`.
