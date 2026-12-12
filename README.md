# PERSIB CONTENT STUDIO — Remote MCP Starter

Paket awal server MCP untuk Claude.ai. Berisi 7 tools untuk produksi konten Persib Bandung.

## Fitur
1. `persib_ide_konten` — ide konten.
2. `persib_naskah_video` — naskah 15 detik sampai 15 menit.
3. `persib_storyboard` — storyboard dan prompt gambar/video AI.
4. `persib_paket_upload` — judul, caption, hashtag, thumbnail, komentar pin.
5. `persib_bank_fakta` — bank fakta dengan catatan verifikasi.
6. `persib_cek_naskah` — audit klaim dan redaksi.
7. `persib_kalender_konten` — kalender 7–30 hari.

## Penting
Ini adalah **source code**, bukan konektor yang sudah online. Claude.ai membutuhkan remote MCP server yang bisa dijangkau melalui internet publik dengan HTTPS pada port standar 443. Claude terhubung dari infrastruktur cloud Anthropic, bukan ke server lokal di ponsel/komputer Anda. Jadi file ZIP ini tidak bisa langsung diunggah sebagai plugin; server harus di-deploy terlebih dahulu.

## Cara deploy singkat
1. Buat akun di layanan hosting Node.js yang mendukung deploy dari GitHub atau Docker.
2. Upload folder ini ke repository GitHub atau deploy ZIP melalui layanan yang mendukungnya.
3. Jalankan perintah build/install default `npm install`; start command `npm start`.
4. Pastikan hosting memberi domain HTTPS publik.
5. Uji `https://DOMAIN-ANDA/health` — hasilnya harus JSON `{"ok":true,...}`.
6. URL MCP adalah `https://DOMAIN-ANDA/mcp`.
7. Opsional: set environment variable `MCP_API_KEY` pada hosting. Jika diaktifkan, di Claude masukkan header `Authorization: Bearer TOKEN_ANDA`. Jangan bagikan token.
8. Di Claude.ai: Customize → Connectors → Add custom connector → masukkan URL `https://DOMAIN-ANDA/mcp` → pilih metode autentikasi yang sesuai → Add/Connect.
9. Di chat Claude, aktifkan connector melalui menu `+` → Connectors bila belum aktif.

Menu Claude dapat berubah. Ikuti dokumentasi resmi:
https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp

## Uji lokal (bukan untuk Claude.ai web)
Persyaratan Node.js 18+:
```bash
npm install
npm start
```
Server mendengarkan port 3000 secara default. Claude.ai web tidak dapat mengakses `stdio` atau `localhost`; gunakan domain HTTPS publik.

## Keamanan dan keterbatasan
- Set `MCP_API_KEY` agar endpoint tidak terbuka tanpa autentikasi. Gunakan token acak yang panjang.
- Jangan memasukkan rahasia ke source code atau repository.
- Server ini belum melakukan browsing, mengambil berita live, atau mengunduh gambar. Minta Claude melakukan riset web dan menyertakan tautan sumber ketika membuat konten aktual.
- Fakta yang berubah atau sensitif waktu harus diverifikasi sebelum dipublikasikan.
- Gunakan foto/footage/logo/musik yang Anda punya hak untuk pakai.
- AI-generated visual untuk peristiwa nyata wajib diberi label ilustrasi/rekonstruksi.

## File utama
- `src/index.js` — server MCP Streamable HTTP.
- `package.json` — dependencies dan start command.
- `Dockerfile` — opsi deployment Docker.
- `render.yaml` — contoh deployment Render.
