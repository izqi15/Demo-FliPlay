/**
 * Konfigurasi terpusat frontend FlipPlay.
 * Saat deploy (Vercel), cukup ubah API_BASE_URL ke domain backend production
 * (https://xxxx.up.railway.app/api). Kode lain tidak perlu disentuh.
 */
const CONFIG = {
  API_BASE_URL: '/api',

  // Sesuai routes/api.php backend FlipPlay.
  ENDPOINTS: {
    register: '/auth/register',
    login: '/auth/login',
    me: '/auth/me',
    collection: (userId) => `/users/${userId}/collection`,
    logout: '/auth/logout',
    media: '/media',                 // publik: katalog (GET)
    creatorMedia: '/creator/media',  // Creator Studio: CRUD (role: creator)
  },

  // Nama field pada MediaResource.
  FIELDS: {
    id: 'id',
    title: 'title',
    type: 'type',
    genre: 'genre',
    year: 'release_year',
    description: 'description',
    fileUrl: 'thumbnail_url',
  },

  // Middleware backend `role:creator` hanya mengizinkan role ini.
  CREATOR_ROLES: ['creator'],
};
