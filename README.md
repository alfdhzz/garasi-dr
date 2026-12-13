# Garasi DR — Website Katalog Penjualan Mobil

Website katalog penjualan mobil bekas pilihan untuk **Garasi DR**, dibangun dengan **HTML5**, **Tailwind CSS**, dan **Vanilla JavaScript** yang ringan, bersih, responsif di semua perangkat, dan siap langsung di-deploy ke **Vercel**.

## Fitur Utama
- **Katalog Unit Interaktif**: Pencarian, filter kategori (`SUV`, `MPV`, `Hatchback`), dan pengurutan (`Terbaru`, `DP Terendah`, `Tahun Terbaru`).
- **Galeri Foto & Detail Modal**: Setiap unit dilengkapi galeri foto lengkap (eksterior, interior, odometer, bagasi) dengan navigasi thumbnail, tombol panah, dan keyboard (`←`, `→`, `Esc`).
- **Privasi Plat Nomor**: 3 digit pertama plat nomor pada foto eksterior di `assets/img/` sudah disensor rapi (`B ***8 SMM`, `B ***4 NZW`, dll). Folder `img/` mentah masuk `.gitignore` agar tidak ikut ter-upload ke GitHub.
- **Simulasi Kredit Interaktif**: Pilih unit atau masukkan simulasi mandiri (harga, DP, tenor) dan langsung kirim rincian ke WhatsApp.
- **Integrasi WhatsApp Langsung**: Setiap unit memiliki pesan WhatsApp otomatis yang sudah mencantumkan nama mobil dan pilihan tenor.

## Struktur Folder
```text
garasi-dr/
├── index.html              # Halaman utama website
├── src/
│   └── input.css           # Sumber CSS Tailwind
├── assets/
│   ├── css/
│   │   └── styles.css      # CSS hasil kompilasi Tailwind (siap produksi)
│   ├── img/                # Foto mobil siap tayang (terkompresi & plat disensor)
│   │   ├── pajero/
│   │   ├── veloz/
│   │   └── brio/
│   └── js/
│       ├── cars-data.js    # Data unit mobil, harga DP, angsuran, dan nomor WA
│       └── main.js         # Logika katalog, modal galeri, dan simulasi kredit
├── package.json
├── tailwind.config.js
├── vercel.json             # Konfigurasi deployment & cache header Vercel
└── .gitignore
```

## Cara Mengubah Data Mobil & Nomor WhatsApp
Buka file `assets/js/cars-data.js` untuk mengubah:
- Nomor WhatsApp & informasi showroom (`SHOWROOM_CONFIG`)
- Daftar unit, harga DP, angsuran, spesifikasi, promo, atau menambah unit baru (`CARS_DATA`)

## Pengembangan Lokal
Jika ingin mengubah class Tailwind CSS:
```bash
npm install
npm run build:css
```
Untuk menjalankan server lokal:
```bash
npm run dev
```

## Cara Push ke GitHub & Deploy ke Vercel

### 1. Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit: website Garasi DR"
git branch -M main
git remote add origin https://github.com/USERNAME/garasi-dr.git
git push -u origin main
```

### 2. Deploy ke Vercel
1. Buka [vercel.com](https://vercel.com) dan login dengan akun GitHub.
2. Klik **Add New Project** → pilih repository `garasi-dr`.
3. Pengaturan proyek:
   - **Framework Preset**: `Other`
   - **Build Command**: *(kosongkan, karena `assets/css/styles.css` sudah terkompilasi)*
   - **Output Directory**: `.` (default)
4. Klik **Deploy**. Website Garasi DR langsung online!
