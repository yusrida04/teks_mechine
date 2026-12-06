# Catatan reel tidak selesai berputar

Saat tuas ditekan, hasil spin sudah terpilih dan strip reel terisi, tetapi efek di `Reel.svelte` membaca state strip/offset serta pool opsi. Pembaruan state tersebut dapat menjalankan ulang efek dan cleanup-nya membatalkan `requestAnimationFrame` atau timer stop. Efek inisialisasi di `+page.svelte` juga membaca `currentResult`, lalu menulis ulang `localOptions` setiap hasil berubah, sehingga pool reel berubah di tengah putaran.

Perbaikan:

- Batasi efek inisialisasi halaman pada perubahan `data.options`; baca kondisi `currentResult` tanpa menjadikannya dependensi efek.
- Ambil snapshot nilai tampilan strip dan pool menggunakan `untrack` di efek reel. Simpan ID spin terakhir sebagai variabel biasa karena nilainya hanya bookkeeping, bukan state UI.
- Jalur event tuas di `SlotMachine.svelte` dan `Lever.svelte` sudah meneruskan klik dengan benar dan tidak perlu diubah.

Verifikasi browser: kombinasi berubah pada putaran normal dan saat `prefers-reduced-motion` aktif; tuas kembali aktif setelah semua reel berhenti.

Saat pengujian, server Vite lain sudah memegang lock proyek. Pengujian dijalankan pada port terpisah dengan `--bypass-lock`; proses server yang sudah ada tidak dihentikan.
