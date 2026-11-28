# Tujuan Aplikasi Group Chat

## Alur aplikasi

1. Pengguna dapat membuat group chat atau melihat daftar seluruh group chat.
2. Pengguna dapat masuk ke group chat dengan memasukkan nama atau menggunakan nama yang dihasilkan secara otomatis, tanpa login.
3. Pengguna dapat berinteraksi di dalam group chat.

## Stack teknologi

1. **Cloudflare Workers** dengan menambahkan ` @cloudflare/vite-plugin` dan `wrangle`.
2. **Hono dan Zod** untuk backend dan validasi.
3. **Drizzle** untuk migrasi dan koneksi database.
4. **Cloudflare D1** untuk menyimpan daftar group chat.
5. **Cloudflare Durable Objects** untuk menyimpan seluruh percakapan setiap group chat.
