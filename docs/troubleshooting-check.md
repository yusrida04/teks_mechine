# Catatan `npm run check`

Pada 6 Desember 2026, `npm run check` gagal karena tipe Node belum tersedia, konfigurasi TypeScript menimpa tipe/path SvelteKit yang dihasilkan, dan alias lama tidak cocok dengan SvelteKit 3.

Perbaikan:

- Tambahkan `@types/node` dan sertakan tipe `node` bersama `$app/types` di `tsconfig.json`; hapus `include` agar konfigurasi generated SvelteKit tidak tertimpa.
- Hapus alias `$lib` dari konfigurasi Vite dan gunakan subpath imports dari `package.json` untuk modul proyek.
- Pada SvelteKit 3, deklarasikan variabel lingkungan di `src/env.ts`, impor variabel server privat dari `$app/env/private`, dan impor `dev` dari `$app/env`.

Verifikasi setelah perbaikan: `npm run check` berhasil dengan 0 error dan 0 warning.

Catatan terpisah: `npm install --save-dev @types/node` melaporkan satu advisori kerentanan tingkat tinggi. Advisori itu tidak ditelusuri atau diperbaiki dalam perubahan ini.
