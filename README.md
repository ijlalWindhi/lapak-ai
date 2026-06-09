# Lapak.AI

Lapak.AI adalah MVP SaaS berbahasa Indonesia untuk pemilik toko online dan UMKM. Aplikasi ini punya 3 alat AI:

- AI Copywriter untuk caption, deskripsi produk, dan hashtag.
- AI Balas Chat untuk membalas calon pembeli sebagai admin toko.
- AI Foto Produk ke Listing untuk menganalisis foto produk dan membuat listing marketplace.

Semua panggilan AI berjalan di Route Handler server-side (`app/api/...`) memakai OpenRouter. API key tidak memakai prefix `NEXT_PUBLIC` dan tidak dikirim ke client.

## Cara Mendapat API Key OpenRouter

1. Buka [OpenRouter Keys](https://openrouter.ai/keys).
2. Login atau buat akun OpenRouter.
3. Buat API key baru.
4. Salin key tersebut ke file `.env.local`.

## Setup Lokal

Buat file `.env.local` dari `.env.example`:

```bash
cp .env.example .env.local
```

Isi key OpenRouter:

```env
OPENROUTER_API_KEY=isi_api_key_openrouter
OPENROUTER_TEXT_MODEL=meta-llama/llama-3.3-70b-instruct:free
OPENROUTER_VISION_MODEL=nvidia/nemotron-nano-12b-v2-vl:free
OPENROUTER_TEXT_FALLBACKS=openai/gpt-oss-20b:free,qwen/qwen3-next-80b-a3b-instruct:free,openrouter/free
```

Install dependency:

```bash
npm install
```

Jalankan development server:

```bash
npm run dev
```

Buka:

- Landing page: `http://localhost:3000`
- Dashboard demo: `http://localhost:3000/app`

## Model OpenRouter

Model default bisa diganti kapan saja lewat ENV karena daftar model gratis OpenRouter sering berubah. Default vision disesuaikan ke model vision gratis yang tersedia saat verifikasi.

- `OPENROUTER_TEXT_MODEL`: model utama untuk copywriter dan balas chat.
- `OPENROUTER_VISION_MODEL`: model utama untuk analisis foto produk.
- `OPENROUTER_TEXT_FALLBACKS`: daftar fallback comma-separated bila model utama 400/404/429.

Jika kuota model gratis penuh, aplikasi menampilkan pesan ramah: "Kuota gratis sedang penuh, coba lagi sebentar ya."

## Deploy ke Vercel

1. Push project ke GitHub/GitLab.
2. Import repository di Vercel.
3. Tambahkan Environment Variables:
   - `OPENROUTER_API_KEY`
   - `OPENROUTER_TEXT_MODEL`
   - `OPENROUTER_VISION_MODEL`
   - `OPENROUTER_TEXT_FALLBACKS`
4. Deploy.

Tidak ada database, login, atau pembayaran di MVP ini. TODO fase berikutnya: tambah auth, database, billing, dan pembatasan kuota per user.

## Perintah Verifikasi

```bash
npm run test
npm run lint
npm run build
```
