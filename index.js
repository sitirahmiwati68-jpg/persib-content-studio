import express from "express";
import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.MCP_API_KEY || "";
const app = express();
app.use(express.json({ limit: "1mb" }));

const clubGuidance = `Konteks Persib Bandung:
- Persib Bandung berbasis di Bandung, Jawa Barat.
- Julukan: Maung Bandung. Pendukung dikenal sebagai Bobotoh.
- Tulis dalam bahasa Indonesia yang alami kecuali diminta bahasa lain.
- Jangan mengarang hasil pertandingan, transfer, kutipan pemain, tanggal, statistik, atau bukti sejarah.
- Bedakan fakta terverifikasi, opini, spekulasi, dan ilustrasi rekonstruksi.
- Visual AI untuk peristiwa sejarah atau pertandingan nyata harus diberi label ilustrasi/rekonstruksi.
- Jangan menyajikan gambar AI sebagai foto arsip atau footage pertandingan asli.
- Hormati hak cipta logo, jersey, foto, footage, musik, dan likeness pemain.
- Untuk berita dan data terkini, lakukan riset web terpisah dan cantumkan sumber serta tanggal. Server ini tidak melakukan browsing otomatis.`;

const facts = [
  ["Sejarah awal", "Cikal bakal Persib adalah Bandoeng Inlandsche Voetbal Bond (BIVB), yang berdiri pada 5 Januari 1919.", "Cocokkan tanggal dan rincian dengan sumber resmi klub atau arsip tepercaya."],
  ["PSSI", "BIVB termasuk klub yang berperan dalam pembentukan PSSI pada 19 April 1930.", "Verifikasi daftar pendiri dan penyebutan organisasi pada sumber sejarah."],
  ["Julukan", "Persib dikenal sebagai Maung Bandung; maung berarti harimau dalam bahasa Sunda.", "Gunakan konteks bahasa dan budaya secara tepat."],
  ["Suporter", "Pendukung Persib dikenal dengan sebutan Bobotoh.", "Hindari menggeneralisasi seluruh suporter."],
  ["Perserikatan", "Persib meraih gelar Perserikatan pada 1937.", "Periksa catatan kompetisi dan arsip sebelum publikasi."],
  ["Liga Indonesia 1995", "Persib mengalahkan Petrokimia Putra 1-0 pada final Liga Indonesia 1994/1995; gol kemenangan dicetak Sutiono Lamso.", "Pastikan skor, pencetak gol, dan nama kompetisi dari laporan/arsip."],
  ["Gelar 2014", "Persib kembali menjadi juara liga pada 2014 setelah gelar 1994/1995.", "Pastikan definisi kompetisi dan rentang penantian konsisten."],
  ["Stadion", "Gelora Bandung Lautan Api (GBLA) merupakan salah satu stadion kandang Persib.", "Periksa venue setiap pertandingan; jangan menganggap semua laga kandang di GBLA."],
  ["Juara 2024", "Persib menjuarai Liga 1 musim 2023/2024 setelah mengalahkan Madura United pada final Championship Series.", "Verifikasi skor dan format final jika dicantumkan."],
  ["Gelar tiga musim", "Persib menjuarai liga pada musim 2023/2024, 2024/2025, dan 2025/2026.", "Klaim sensitif waktu; cek sumber liga resmi sebelum menyebut rekor atau status klub pertama."]
];

function makeServer() {
  const server = new McpServer({ name: "persib-content-studio", version: "1.0.0" });

  server.tool(
    "persib_ide_konten",
    "Buat ide konten Persib Bandung berdasarkan tema, platform, dan gaya.",
    {
      tema: z.string().default("fakta unik Persib"),
      jumlah: z.number().int().min(1).max(20).default(10),
      platform: z.enum(["TikTok", "YouTube Shorts", "Instagram Reels", "YouTube"]).default("TikTok"),
      gaya: z.enum(["storytelling", "edukatif", "dramatis", "humoris", "berita"]).default("storytelling")
    },
    async ({ tema, jumlah, platform, gaya }) => {
      const angles = ["fakta yang jarang diketahui", "timeline sejarah", "mitos vs fakta", "tokoh dan momen penting", "rekor yang perlu diverifikasi", "kisah di balik layar", "peran Bobotoh", "analisis taktik ringan", "perjalanan menuju gelar", "pertanyaan untuk komentar"];
      const ideas = Array.from({ length: jumlah }, (_, i) => `${i + 1}. ${tema} — sudut: ${angles[i % angles.length]}. Format ${platform}, gaya ${gaya}.`);
      return { content: [{ type: "text", text: `${clubGuidance}\n\n${ideas.join("\n")}\n\nTambahkan sumber dan tanggal untuk setiap klaim faktual yang berubah.` }] };
    }
  );

  server.tool(
    "persib_naskah_video",
    "Tulis naskah video Persib dengan hook, narasi, arahan visual, overlay, dan CTA.",
    {
      topik: z.string(),
      durasi_detik: z.number().int().min(15).max(900).default(60),
      platform: z.enum(["TikTok", "YouTube Shorts", "Instagram Reels", "YouTube"]).default("TikTok"),
      gaya: z.enum(["storytelling", "dramatis", "edukatif", "santai", "berita"]).default("storytelling"),
      fakta_dan_sumber: z.string().optional()
    },
    async ({ topik, durasi_detik, platform, gaya, fakta_dan_sumber }) => {
      const targetWords = Math.round(durasi_detik * 2.2);
      return { content: [{ type: "text", text: `${clubGuidance}\n\nBuat naskah ${durasi_detik} detik (sekitar ${targetWords} kata) untuk ${platform}.\nTopik: ${topik}\nGaya: ${gaya}\nFakta/sumber dari pengguna: ${fakta_dan_sumber || "Belum diberikan. Tandai klaim yang perlu verifikasi; jangan mengarang."}\n\nSusunan: (1) hook 0-3 detik, (2) narasi lisan natural, (3) arahan visual/B-roll per bagian, (4) overlay singkat, (5) CTA komentar, (6) daftar klaim yang perlu dicek. Buat naskah siap TTS dan jangan masukkan label teknis ke narasi yang dibacakan.` }] };
    }
  );

  server.tool(
    "persib_storyboard",
    "Buat storyboard per adegan beserta prompt gambar AI dan video AI.",
    {
      topik: z.string(),
      durasi_detik: z.number().int().min(15).max(900).default(180),
      jumlah_adegan: z.number().int().min(3).max(60).default(30),
      rasio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
      gaya_visual: z.string().default("cinematic football documentary")
    },
    async ({ topik, durasi_detik, jumlah_adegan, rasio, gaya_visual }) => {
      return { content: [{ type: "text", text: `${clubGuidance}\n\nBuat storyboard: ${topik}\nDurasi total: ${durasi_detik} detik; ${jumlah_adegan} adegan; rata-rata ${(durasi_detik / jumlah_adegan).toFixed(1)} detik per adegan; rasio ${rasio}; gaya ${gaya_visual}.\n\nUntuk setiap adegan sertakan: nomor, timecode, bagian narasi, deskripsi shot, prompt gambar AI (bahasa Inggris), prompt image-to-video (bahasa Inggris), gerak kamera, transisi, teks overlay Indonesia, sound effect/musik, dan catatan kebutuhan footage asli. Jangan buat wajah pemain, logo resmi, jersey sponsor, atau foto sejarah palsu secara tidak akurat. Tandai rekonstruksi sejarah sebagai “ilustrasi rekonstruksi”. Sisakan ruang subtitle pada video vertikal.` }] };
    }
  );

  server.tool(
    "persib_paket_upload",
    "Buat judul, caption, deskripsi, hashtag, brief thumbnail, dan komentar pin.",
    {
      topik: z.string(),
      platform: z.enum(["TikTok", "YouTube Shorts", "Instagram Reels", "YouTube"]).default("TikTok"),
      kata_kunci: z.string().optional(),
      gaya: z.enum(["penasaran", "dramatis", "informatif", "komunitas"]).default("penasaran")
    },
    async ({ topik, platform, kata_kunci, gaya }) => {
      return { content: [{ type: "text", text: `${clubGuidance}\n\nBuat paket publikasi ${platform} untuk: ${topik}\nKata kunci: ${kata_kunci || "Persib Bandung, Maung Bandung, Bobotoh"}\nGaya: ${gaya}\n\nHasilkan 5 judul, 2 caption, deskripsi, 8-12 hashtag relevan, brief thumbnail (maksimal 5 kata), komentar pin, dan CTA. Jangan membuat klaim yang tidak ada dalam konten.` }] };
    }
  );

  server.tool(
    "persib_bank_fakta",
    "Tampilkan bank 10 fakta dasar Persib dan catatan verifikasi.",
    { nomor: z.number().int().min(1).max(10).optional() },
    async ({ nomor }) => {
      const selected = facts.map((f, i) => ({ n: i + 1, f })).filter(x => !nomor || x.n === nomor);
      const output = selected.map(({ n, f }) => `${n}. ${f[0]}\nKlaim: ${f[1]}\nPengecekan: ${f[2]}`).join("\n\n");
      return { content: [{ type: "text", text: `${clubGuidance}\n\nBANK FAKTA (bukan pengganti pemeriksaan sumber):\n${output}` }] };
    }
  );

  server.tool(
    "persib_cek_naskah",
    "Audit naskah Persib: klaim yang butuh sumber, risiko keliru, dan saran redaksi.",
    { naskah: z.string(), sumber: z.string().optional() },
    async ({ naskah, sumber }) => {
      return { content: [{ type: "text", text: `${clubGuidance}\n\nAudit naskah berikut. Jangan menganggap klaim benar hanya karena tertulis.\n\nNASKAH:\n${naskah}\n\nSUMBER:\n${sumber || "Tidak diberikan"}\n\nBuat tabel: klaim, status (didukung/perlu sumber/berpotensi keliru/opini), bukti yang dibutuhkan, saran redaksi. Periksa tanggal, skor, nama pemain, gelar, statistik, transfer, kutipan, dan nama kompetisi. Akhiri dengan versi naskah yang lebih aman tanpa menambah fakta baru.` }] };
    }
  );

  server.tool(
    "persib_kalender_konten",
    "Susun kalender konten Persib untuk 7 sampai 30 hari.",
    {
      jumlah_hari: z.number().int().min(7).max(30).default(14),
      frekuensi_per_hari: z.number().int().min(1).max(3).default(1),
      fokus: z.string().default("campuran: sejarah, fakta, pemain, suporter, dan edukasi sepak bola")
    },
    async ({ jumlah_hari, frekuensi_per_hari, fokus }) => {
      return { content: [{ type: "text", text: `${clubGuidance}\n\nSusun kalender ${jumlah_hari} hari, ${frekuensi_per_hari} konten per hari. Fokus: ${fokus}.\nBuat tabel: hari, ide, hook, format/durasi, aset visual, CTA, status verifikasi. Seimbangkan topik evergreen dan aktual. Jangan mengarang jadwal atau berita terbaru; tandai topik aktual untuk riset pada hari publikasi.` }] };
    }
  );

  return server;
}

// Claude.ai remote connectors connect over public HTTPS.
// Optional shared bearer token: set MCP_API_KEY in the hosting environment,
// then configure Claude to send Authorization: Bearer <key>.
function authorized(req, res, next) {
  if (!API_KEY) return next();
  const provided = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (provided !== API_KEY) return res.status(401).json({ error: "Unauthorized" });
  next();
}

app.get("/health", (_req, res) => res.json({ ok: true, service: "persib-content-studio-mcp" }));

app.post("/mcp", authorized, async (req, res) => {
  const server = makeServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });
  res.on("close", () => {
    transport.close();
    server.close();
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request error:", error);
    if (!res.headersSent) res.status(500).json({ error: "MCP request failed" });
  }
});

app.get("/mcp", authorized, (_req, res) => {
  res.status(405).set("Allow", "POST").send("Method Not Allowed");
});
app.delete("/mcp", authorized, (_req, res) => {
  res.status(405).set("Allow", "POST").send("Method Not Allowed");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Persib Content Studio MCP listening on port ${PORT}`);
});
