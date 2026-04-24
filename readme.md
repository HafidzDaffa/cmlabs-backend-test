# 📖 Web Crawler API - Dokumentasi

## Daftar Isi

- [Apa itu Web Crawling?](#apa-itu-web-crawling)
- [Tech Stack](#tech-stack)
- [Cara Menjalankan Project](#cara-menjalankan-project)
- [Daftar API Endpoints](#daftar-api-endpoints)
- [Struktur Project](#struktur-project)

---

## Apa itu Web Crawling?

**Web Crawling** (atau sering disebut **web scraping**) adalah proses otomatis untuk mengunjungi halaman web dan mengambil konten HTML-nya. Bayangkan seperti robot yang membuka browser, mengunjungi sebuah website, lalu menyalin seluruh isi halaman tersebut.

### Mengapa perlu Crawling?

| Kegunaan | Contoh |
|---|---|
| **Analisis konten** | Melihat struktur HTML website kompetitor |
| **Monitoring** | Memantau perubahan konten sebuah website |
| **Indexing** | Seperti yang dilakukan Google untuk mengindex website |
| **Arsip** | Menyimpan snapshot halaman web untuk keperluan dokumentasi |

### Jenis Website yang Di-crawl

Project ini mendukung crawling untuk **3 jenis website**:

- **SSR (Server-Side Rendering)** — HTML sudah lengkap saat pertama kali dikirim dari server. Contoh: website tradisional.
- **SPA (Single Page Application)** — Konten di-render oleh JavaScript di browser. Perlu menunggu JavaScript selesai dijalankan sebelum bisa mengambil HTML. Contoh: React, Vue, Angular apps.
- **PWA (Progressive Web App)** — Mirip SPA, tapi dengan fitur tambahan seperti offline support dan service workers.

### Bagaimana Crawling Bekerja di Project Ini?

Project ini menggunakan **Puppeteer** (headless Chrome browser) untuk melakukan crawling:

1. Membuka browser Chrome secara headless (tanpa tampilan)
2. Mengunjungi URL target
3. Menunggu sampai semua network request selesai (`networkidle0`)
4. Menunggu tambahan 3 detik untuk animasi/rendering dinamis
5. Mengambil seluruh HTML content dari halaman
6. Menyimpan hasilnya sebagai file `.html` di folder `crawl-results/`

> **Note:** Project ini juga menggunakan `puppeteer-extra-plugin-stealth` untuk menghindari deteksi anti-bot dari website target.

---

## Tech Stack

| Teknologi | Kegunaan |
|---|---|
| **Express.js v5** | Web framework untuk membuat REST API |
| **Puppeteer** | Headless browser untuk crawling website |
| **puppeteer-extra** | Plugin wrapper untuk Puppeteer |
| **puppeteer-extra-plugin-stealth** | Bypass deteksi anti-bot |
| **Swagger (swagger-jsdoc + swagger-ui-express)** | Auto-generate dokumentasi API interaktif |
| **Nodemon** | Auto-restart server saat development |

---

## Cara Menjalankan Project

### Prerequisites

- **Node.js** versi 18 atau lebih baru
- **npm** (biasanya sudah include dengan Node.js)
- **Google Chrome / Chromium** (dibutuhkan oleh Puppeteer, biasanya otomatis di-download saat install)

### Langkah-langkah

#### 1. Clone Repository

```bash
git clone <repository-url>
cd tes_cmlabs
```

#### 2. Install Dependencies

```bash
npm install
```

> Proses ini juga akan mendownload Chromium browser yang dibutuhkan Puppeteer. Ukurannya cukup besar (~170MB), jadi pastikan koneksi internet stabil.

#### 3. Jalankan Server (Development Mode)

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000` dengan **auto-reload** (menggunakan Nodemon). Setiap kali ada perubahan kode, server akan restart otomatis.

#### 4. Jalankan Server (Production Mode)

```bash
npm start
```

Server berjalan tanpa auto-reload.

#### 5. Akses Swagger UI

Buka browser dan kunjungi:

```
http://localhost:3000/api-docs
```

Di sini kamu bisa melihat dan mencoba semua API endpoint secara interaktif.

---

## Daftar API Endpoints

### 1. `POST /api/crawl` — Crawl Satu URL

**Kegunaan:** Meng-crawl satu URL spesifik yang diberikan user dan menyimpan hasilnya sebagai file HTML.

**Request:**

```bash
curl -X POST http://localhost:3000/api/crawl \
  -H "Content-Type: application/json" \
  -d '{"url": "https://cmlabs.co"}'
```

**Request Body:**

```json
{
  "url": "https://cmlabs.co"
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `url` | string | ✅ Ya | URL website yang ingin di-crawl |

**Response Sukses (200):**

```json
{
  "success": true,
  "files": ["/absolute/path/to/crawl-results/cmlabs.co.html"]
}
```

**Response Error (400) — URL tidak diberikan:**

```json
{
  "error": "URL is required in the body: { \"url\": \"https://example.com\" }"
}
```

**Response Error (500) — Gagal crawl:**

```json
{
  "success": false,
  "error": "Navigation timeout of 60000 ms exceeded"
}
```

---

### 2. `GET /api/crawl/batch` — Crawl Batch (3 Website Sekaligus)

**Kegunaan:** Memicu crawling untuk **3 website target yang sudah ditentukan** secara berurutan (sequential):

1. `https://cmlabs.co`
2. `https://sequence.day`
3. `https://banyumax.id`

> **Penting:** API ini bersifat **asynchronous**. Artinya, response langsung dikembalikan tanpa menunggu proses crawling selesai. Proses crawling berjalan di background.

**Request:**

```bash
curl http://localhost:3000/api/crawl/batch
```

**Response Sukses (200):**

```json
{
  "success": true,
  "message": "Batch crawl started for cmlabs.co, sequence.day, and banyumax.id"
}
```

**Catatan:** Hasil crawling akan tersimpan di folder `crawl-results/` setelah proses selesai. Gunakan endpoint `/api/results` untuk mengecek hasilnya.

---

### 3. `GET /api/results` — Lihat Semua Hasil Crawl

**Kegunaan:** Menampilkan daftar semua file HTML yang telah berhasil di-crawl dan tersimpan di folder `crawl-results/`.

**Request:**

```bash
curl http://localhost:3000/api/results
```

**Response Sukses (200):**

```json
{
  "success": true,
  "files": [
    {
      "name": "cmlabs.co.html",
      "path": "/absolute/path/to/crawl-results/cmlabs.co.html",
      "size": 2071527
    },
    {
      "name": "sequence.day.html",
      "path": "/absolute/path/to/crawl-results/sequence.day.html",
      "size": 153419
    },
    {
      "name": "banyumax.id.html",
      "path": "/absolute/path/to/crawl-results/banyumax.id.html",
      "size": 120838
    }
  ]
}
```

| Field | Tipe | Keterangan |
|---|---|---|
| `name` | string | Nama file HTML |
| `path` | string | Path absolut ke file |
| `size` | integer | Ukuran file dalam bytes |

---

## Struktur Project

```
tes_cmlabs/
├── src/
│   ├── index.js            # Entry point, definisi semua API routes + Swagger config
│   └── services/
│       └── crawler.js       # Logic crawling menggunakan Puppeteer
├── crawl-results/           # Folder penyimpanan hasil crawl (file HTML)
│   ├── cmlabs.co.html
│   ├── sequence.day.html
│   └── banyumax.id.html
├── package.json             # Dependencies dan scripts
├── .gitignore               # File yang diabaikan oleh Git
└── DOCUMENTATION.md         # File dokumentasi ini
```

### Penjelasan File Utama

- **`src/index.js`** — File utama yang menjalankan Express server, mendefinisikan 3 API endpoint, dan mengkonfigurasi Swagger UI untuk dokumentasi interaktif.
- **`src/services/crawler.js`** — Berisi logic crawling menggunakan Puppeteer dengan stealth plugin. Menangani pembukaan browser headless, navigasi ke URL, pengambilan HTML, dan penyimpanan ke file.
- **`crawl-results/`** — Folder tempat menyimpan file HTML hasil crawling. Nama file diambil dari hostname URL target (contoh: `cmlabs.co.html`).
