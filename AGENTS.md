## Project Configuration

- **Language**: TypeScript
- **Package Manager**: npm
- **Add-ons**: tailwindcss, sveltekit-adapter

---

# AGENTS.md

Panduan untuk AI coding agent yang mengerjakan proyek ini. Baca seluruhnya sebelum menulis kode.

## Ringkasan proyek

Web **slot machine teks** untuk satu pengguna (pemilik proyek). Tiga reel berisi teks. Satu putaran menghasilkan satu brief desain web, misalnya *Ghibli × portofolio × Caveat*. Hasilnya dipakai sebagai bahan konten vibe coding di Instagram: pemilik membangun web dari brief itu lalu memamerkan desainnya.

Ini **bukan** aplikasi judi. Tidak ada uang, saldo, taruhan, koin, atau jackpot. Jangan menambahkan mekanik seperti itu, termasuk sebagai "efek visual".

## Tiga reel

| Reel | Kunci di database | Isi |
|---|---|---|
| 1 | `tema` | Tema desain, sudah mencakup gaya visualnya (Anime, BTS, Ghibli, Y2K, Coquette, dst.) |
| 2 | `jenis_web` | Jenis halaman web (landing page, portofolio, link-in-bio, undangan digital, halaman 404, dst.) |
| 3 | `font` | Nama font Google Fonts (Playfair Display, Caveat, Press Start 2P, Syne, dst.) |

Teks tiap opsi di reel `font` **ditampilkan dengan font aslinya sendiri**. Contoh: "Caveat" tampil bertulisan Caveat.

## Tech stack

- **SvelteKit** dengan **Svelte 5** (pakai runes: `$state`, `$derived`, `$effect`) dan TypeScript. Bukan Svelte murni, karena proyek butuh route server untuk menyimpan kunci rahasia.
- **Supabase** (Postgres) sebagai database
- **Vercel** sebagai hosting (`@sveltejs/adapter-vercel`)
- **Tailwind CSS v4** lewat plugin Vite (`@tailwindcss/vite`) untuk tata letak halaman, kotak hasil, form, dan tombol.
- **CSS biasa** (`src/lib/styles/machine.css`) untuk menggambar mesin itu sendiri (kabinet, bingkai, bohlam, tuas, animasi reel), karena gradasi berlapis dan `@keyframes` lebih mudah dibaca dan dijaga di CSS daripada di deretan utility class. Warna tetap lewat variabel CSS dan boleh dipakai Tailwind lewat `var(--...)`.
- Font Google Fonts lewat tag `<link>` di `src/app.html` dengan `display=swap`
- Semua komponen ditulis dalam Svelte 5. Jangan menulis React atau JSX.

Prioritas: **cepat dan hemat RAM**. Jangan menambah dependensi tanpa alasan kuat. Dilarang untuk bagian mesin: library animasi (GSAP, Framer Motion), Three.js, dan library UI siap pakai. Animasi cukup CSS (`transform`, `transition`, `@keyframes`) karena dijalankan GPU.

## Tampilan mesin

Mesin **digambar ulang dengan CSS dan SVG**. Jangan memakai gambar referensi sebagai latar atau aset. Alasannya: posisi reel bisa bergeser di ukuran layar berbeda, warnanya tidak bisa diganti, dan lisensi gambar stok tidak jelas.

Susunan utama halaman:

1. **Header atas**: judul aplikasi, serta tombol utilitas terpisah untuk **Tambah opsi** dan melihat/mengembalikan opsi **Terpakai**.
2. **Mesin (lima lapisan, dari luar ke dalam)**:
   - **Kabinet**: kotak dengan sudut atas melengkung dan gradasi merah/pink. Bohlam di tepi berupa lingkaran kecil emas yang berkedip bergantian lewat satu `@keyframes`.
   - **Bingkai biru**: kotak dalam dengan gradasi biru dan `box-shadow: inset` agar terlihat cekung.
   - **Tiga jendela emas**: tiap jendela memakai `overflow: hidden`. Isinya kolom teks panjang yang bergeser dengan `translateY`, easing melambat di akhir, berhenti tepat di opsi terpilih. Ketiga reel berhenti **bergantian** (reel 1, lalu 2, lalu 3).
   - **Tuas** di sisi kanan: satu SVG (bola biru, batang, dudukan emas). Saat ditekan atau ditarik, batang berputar ke bawah dari titik dudukan lalu kembali, dan di akhir gerakan itu putaran dimulai. Area sentuh di HP dibuat lebih besar. Tuas harus berupa `<button>` agar bisa diakses keyboard.
3. **Area hasil di bawah mesin**:
   - **Tiga kotak hasil**: setelah reel berhenti, menampilkan hasil putaran secara berurutan untuk **Tema desain**, **Jenis halaman**, dan **Tipografi**.
   - **Tombol pakai**: tombol `"Pakai kombinasi ini"` untuk menandai ketiga opsi terpilih sebagai `terpakai`.

Aturan tampilan:

- Semua ukuran memakai satuan relatif (`rem`, `%`, `vw`, `clamp()`), supaya mesin mengecil sendiri di HP tanpa bentuknya rusak.
- Semua warna lewat **variabel CSS** di `:root`, jangan ditulis langsung di komponen.
- Hormati `prefers-reduced-motion`: jika aktif, reel langsung loncat ke hasil tanpa animasi putar.
- Kerjakan per lapisan. Jangan menghasilkan seluruh mesin dalam satu langkah.
- Semua kotak (tiga jendela reel dan tiga kotak hasil) harus sejajar rapi dalam baris yang sama tanpa pergeseran naik-turun, menggunakan grid tiga kolom sama lebar dengan tinggi dan perataan yang seragam serta teks rapi tanpa mendorong ukuran kotak.

### Palet

Versi pertama memakai warna asli referensi (merah, biru, emas). Palet alternatif (plum, pink, lilac, emas) disiapkan agar bisa ditukar hanya dengan mengubah variabel.

```css

:root {
  --page-bg: #fff8e1;       /* latar halaman: kuning putih susu */
  --cabinet: #ff7a90;       /* kabinet: pink permen */
  --cabinet-dark: #e8566f;  /* ujung bawah gradasi kabinet */
  --frame: #5bc0f8;         /* bingkai dalam: biru langit */
  --frame-dark: #3a9be0;
  --gold: #ffc93c;          /* bingkai jendela reel: kuning matahari */
  --gold-light: #ffe08a;
  --reel-bg: #fffdf5;       /* latar teks di dalam reel */
  --lever: #8c7bff;         /* bola tuas: lilac */
  --accent: #7ed9b5;        /* garis kotak hasil: mint */
  --bulb: #fff3b0;          /* bohlam */
  --outline: #3b2a4a;       /* garis tepi mesin */
  --text: #3b2a4a;          /* semua teks */
}
```

### Font

- **Judul**: Syne
- **Teks antarmuka** (tombol, label, form): Space Grotesk
- **Isi reel `font`**: tiap opsi memakai font yang dinamai opsinya. Muat lewat tag `<link>` Google Fonts di `src/app.html`. Opsi yang ditambahkan pengguna dan fontnya belum dimuat harus tampil dengan font fallback, bukan error.

## Data

Satu tabel `options` di Supabase:

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid | primary key |
| `reel` | text | salah satu dari `tema`, `jenis_web`, `font` (pakai CHECK constraint) |
| `label` | text | teks opsi |
| `status` | text | `tersedia` atau `terpakai` |
| `created_at` | timestamptz | default `now()` |
| `used_at` | timestamptz | null sampai opsi dipakai |

Isi awal (seed) berupa daftar opsi default untuk ketiga reel.

## Perilaku inti

1. **Putar**: untuk tiap reel yang tidak dikunci, pilih satu opsi acak dari yang berstatus `tersedia`. Hasil ditampilkan di kotak hasil, tapi **belum** dianggap terpakai.
2. **Hold**: pengguna bisa mengunci satu reel. Reel terkunci tidak ikut berputar dan opsinya tetap.
3. **Pakai**: tombol "pakai kombinasi ini" memindahkan ketiga opsi terpilih ke `terpakai` (set `status` dan `used_at`). Hanya tombol ini yang menghabiskan opsi. Memutar iseng tidak.
4. **Isi ulang otomatis**: jika sebuah reel tidak punya opsi `tersedia`, kembalikan semua opsi `terpakai` di reel itu menjadi `tersedia` (siklus baru), lalu lanjutkan putaran. Mesin tidak boleh macet karena satu reel habis.
5. **Kembalikan**: pengguna bisa memulihkan opsi dari terpakai ke tersedia secara manual.
6. **Tambah opsi**: memiliki tombol sendiri untuk membuka/mengirim form dengan textarea, satu opsi per baris, pilihan reel tujuan, dan tombol simpan/tambahkan sendiri. Abaikan baris kosong dan duplikat (bandingkan tanpa memperhatikan huruf besar-kecil, dalam reel yang sama).
7. **Sinkron antar perangkat**: data diambil ulang saat tab kembali aktif (`visibilitychange`). Supabase Realtime opsional, jangan jadi kebutuhan.

## Keamanan

Tautan situs bisa dibuka dari HP, jadi siapa pun yang tahu tautannya bisa mengubah data jika tidak dijaga.

- Satu kata sandi di environment variable `APP_PASSWORD`, diperiksa **di server** (form action atau `+server.ts` SvelteKit).
- Setelah benar, set cookie `httpOnly`, `secure`, `sameSite=lax`. Semua aksi yang mengubah data (pakai, tambah, kembalikan) wajib memeriksa cookie ini di server.
- Kunci Supabase (`SUPABASE_SERVICE_ROLE_KEY`) hanya dipakai di server. Baca hanya lewat `$env/static/private` atau `$env/dynamic/private`. **Jangan pernah** memakai prefiks `PUBLIC_` untuk kunci rahasia, dan jangan mengirimnya ke komponen klien.
- Aktifkan Row Level Security di tabel `options`. Akses tulis hanya lewat server.
- Jangan commit file `.env*` ke repositori.

## Struktur folder (usulan)

```
src/
  app.html                # tag <link> Google Fonts
  lib/
    components/
      SlotMachine.svelte  # kabinet, bingkai, jendela, tuas
      Reel.svelte         # satu kolom reel dan animasinya
      Lever.svelte        # tuas (SVG + button)
      ResultBoxes.svelte  # tiga kotak hasil
      AddOptions.svelte   # form tambah opsi
    server/
      supabase.ts         # klien Supabase, hanya server
      auth.ts             # cek kata sandi dan cookie
    pick.ts               # logika pilih acak dan isi ulang
    styles/
      machine.css         # variabel warna dan gaya mesin
  routes/
    +layout.svelte        # impor Tailwind dan machine.css
    +page.svelte          # halaman utama: mesin + kotak hasil
    +page.server.ts       # load opsi + form actions: pakai, tambah, kembalikan
    login/
      +page.svelte        # input kata sandi
      +page.server.ts     # cek kata sandi, set cookie
```

## Perintah

```bash
npm install
npm run dev        # pengembangan
npm run check      # svelte-check + TypeScript
npm run build      # cek build sebelum deploy
```

Dev server Vite (SvelteKit) biasanya lebih ringan dari `next dev`, tapi tetap matikan setelah selesai bekerja. Untuk pemakaian sehari-hari, gunakan tautan hasil deploy di Vercel. Jalankan `npm run check` sebelum menyatakan pekerjaan selesai.

## Konvensi

- TypeScript ketat, tanpa `any`.
- Teks antarmuka pengguna (UI) memakai bahasa Indonesia.
- Nama variabel, fungsi, tipe/interface, konstanta, dan logika kode memakai bahasa Inggris yang sederhana, jelas, dan mudah dipahami (hindari singkatan yang membingungkan atau istilah terlalu rumit, misalnya gunakan `selectedTheme`, `spinReels()`, `refillOptions()`).
- Muat data di `+page.server.ts` (`load`) dan ubah data lewat form actions SvelteKit, bukan dari kode klien. Komponen hanya menangani interaksi (tuas, animasi reel, form).
- Jika terjadi error saat pengembangan, build, atau pengecekan (npm run check), catat penyebab dan solusinya ke file baru di folder docs/ (misalnya docs/error-log.md atau docs/troubleshooting-<topik>.md) agar mudah dilacak.
- Logika pemilihan acak dan isi ulang ditaruh di `src/lib/pick.ts` sebagai fungsi murni agar mudah diuji.
- Teks antarmuka berbahasa Indonesia. Nama variabel dan fungsi berbahasa Inggris.
- Satu perubahan, satu commit, dengan pesan yang menjelaskan apa yang berubah.

## Yang tidak boleh dilakukan

- Menambah mekanik judi: saldo, taruhan, koin, jackpot, atau tampilan "menang".
- Memakai gambar referensi mesin sebagai aset.
- Menaruh kunci rahasia di kode klien atau di repositori.
- Menambah framework CSS lain (selain Tailwind), library animasi, atau dependensi berat tanpa persetujuan pemilik proyek.
- Menulis ulang seluruh file untuk perubahan kecil. Ubah bagian yang perlu saja.
- Mengirim banyak fitur sekaligus. Kerjakan berurutan dan pastikan jalan sebelum lanjut.
- Memakai emoji 3D atau ilustrasi/aset 3D di dalam antarmuka maupun mesin.
- Menambah tombol putar mesin terpisah di luar tuas atau teks status seperti *"Brief baru siap!"*.
- Membiarkan error berulang tanpa catatan atau menulis log error panjang di luar dokumentasi; jika ada error, buat file baru di folder docs/ untuk mencatat masalah dan perbaikannya.
- Bertanya hal yang sudah jelas di panduan atau menunda eksekusi karena pertanyaan yang tidak perlu

## Urutan pengerjaan yang disarankan

1. Buat proyek dengan `npx sv create` (TypeScript, Tailwind, adapter Vercel), lalu mesin statis dengan tiga lapisan pertama (kabinet, bingkai, jendela) dan data contoh di kode
2. Animasi putar reel dan berhenti bergantian
3. Tuas dan tiga kotak hasil (Tema desain, Jenis halaman, Tipografi)
4. Hubungkan ke Supabase dan tampilkan data asli
5. Tombol "pakai", isi ulang otomatis, dan kembalikan
6. Tombol Form tambah opsi
7. Login kata sandi dan pengaman aksi tulis
8. Hold, lalu penyesuaian tampilan HP dan Desktop
