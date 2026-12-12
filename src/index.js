
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod/v4";

const guidance = `
Konteks Persib Bandung:
- Klub sepak bola dari Bandung, Jawa Barat.
- Julukan: Maung Bandung.
- Suporter dikenal sebagai Bobotoh.
- Jangan mengarang skor, transfer, statistik, kutipan, atau sejarah.
- Bedakan fakta, opini, spekulasi, dan rekonstruksi.
- Verifikasi informasi aktual dengan sumber tepercaya.
- Hormati hak cipta foto, logo, jersey, musik, dan footage.
`;

const facts = [
["Sejarah awal", "BIVB berdiri pada 5 Januari 1919.", "Verifikasi melalui arsip sejarah."],
["PSSI", "BIVB berperan dalam pembentukan PSSI pada 19 April 1930.", "Periksa arsip pendirian PSSI."],
["Julukan", "Persib dikenal sebagai Maung Bandung.", "Maung berarti harimau dalam bahasa Sunda."],
["Suporter", "Pendukung Persib dikenal sebagai Bobotoh.", "Hindari generalisasi suporter."],
["Perserikatan", "Persib meraih gelar Perserikatan pada 1937.", "Periksa arsip kompetisi."],
["Liga 1995", "Persib mengalahkan Petrokimia Putra 1-0 pada final Liga Indonesia 1994/1995.", "Verifikasi skor dan pencetak gol."],
["Gelar 2014", "Persib menjadi juara liga pada 2014.", "Periksa catatan kompetisi."],
["Stadion", "GBLA merupakan salah satu stadion kandang Persib.", "Periksa venue setiap pertandingan."],
["Juara 2024", "Persib menjuarai Liga 1 musim 2023/2024.", "Verifikasi hasil final."],
["Gelar 2025/2026", "Periksa status gelar Persib musim 2025/2026 sebelum publikasi.", "Wajib menggunakan sumber resmi."]
];

function makeServer() {
  const server = new McpServer({
    name: "persib-content-studio",
    version: "2.0.0"
  });

  server.registerTool("persib_ide_konten", {
    description: "Membuat ide konten Persib Bandung.",
    inputSchema: {
      tema: z.string().default("fakta unik Persib"),
      jumlah: z.number().int().min(1).max(20).default(10),
      platform: z.enum(["TikTok", "YouTube Shorts", "Instagram Reels", "YouTube"]).default("TikTok"),
      gaya: z.enum(["storytelling", "edukatif", "dramatis", "humoris", "berita"]).default("storytelling")
    }
  }, async ({ tema, jumlah, platform, gaya }) => {
    const angles = [
      "fakta yang jarang diketahui",
      "timeline sejarah",
      "mitos vs fakta",
      "tokoh dan momen penting",
      "rekor yang perlu diverifikasi",
      "kisah di balik layar",
      "peran Bobotoh",
      "analisis taktik ringan",
      "perjalanan menuju gelar",
      "pertanyaan untuk komentar"
    ];
    const ideas = Array.from({ length: jumlah }, (_, i) =>
      `${i + 1}. ${tema} — ${angles[i % angles.length]}. Format ${platform}, gaya ${gaya}.`
    );
    return { content: [{ type: "text", text: `${guidance}\n${ideas.join("\n")}` }] };
  });

  server.registerTool("persib_naskah_video", {
    description: "Membuat naskah video Persib siap TTS.",
    inputSchema: {
      topik: z.string(),
      durasi_detik: z.number().int().min(15).max(900).default(60),
      platform: z.enum(["TikTok", "YouTube Shorts", "Instagram Reels", "YouTube"]).default("TikTok"),
      gaya: z.enum(["storytelling", "dramatis", "edukatif", "santai", "berita"]).default("storytelling"),
      fakta_dan_sumber: z.string().optional()
    }
  }, async ({ topik, durasi_detik, platform, gaya, fakta_dan_sumber }) => ({
    content: [{
      type: "text",
      text: `${guidance}
Buat naskah video Persib:
Topik: ${topik}
Durasi: ${durasi_detik} detik
Target: sekitar ${Math.round(durasi_detik * 2.2)} kata
Platform: ${platform}
Gaya: ${gaya}
Fakta dan sumber: ${fakta_dan_sumber || "Belum diberikan. Tandai klaim yang perlu diverifikasi."}

Susunan:
1. Hook pembuka.
2. Narasi natural siap TTS.
3. Arahan visual/B-roll.
4. Teks overlay.
5. CTA komentar.
6. Daftar klaim yang perlu diverifikasi.

Jangan memasukkan label teknis ke narasi yang dibacakan.`
    }]
  }));

  server.registerTool("persib_storyboard", {
    description: "Membuat storyboard dan prompt gambar/video AI.",
    inputSchema: {
      topik: z.string(),
      durasi_detik: z.number().int().min(15).max(900).default(180),
      jumlah_adegan: z.number().int().min(3).max(60).default(30),
      rasio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
      gaya_visual: z.string().default("cinematic football documentary")
    }
  }, async ({ topik, durasi_detik, jumlah_adegan, rasio, gaya_visual }) => ({
    content: [{
      type: "text",
      text: `${guidance}
Buat storyboard untuk: ${topik}
Durasi: ${durasi_detik} detik
Jumlah adegan: ${jumlah_adegan}
Rasio: ${rasio}
Gaya: ${gaya_visual}

Untuk setiap adegan berikan:
- Nomor dan timecode.
- Bagian narasi.
- Deskripsi shot.
- Prompt gambar AI dalam bahasa Inggris.
- Prompt image-to-video dalam bahasa Inggris.
- Gerak kamera dan transisi.
- Teks overlay bahasa Indonesia.
- Sound effect/musik.
- Catatan kebutuhan footage asli.

Tandai rekonstruksi sejarah sebagai ilustrasi rekonstruksi.`
    }]
  }));

  server.registerTool("persib_paket_upload", {
    description: "Membuat paket publikasi media sosial Persib.",
    inputSchema: {
      topik: z.string(),
      platform: z.enum(["TikTok", "YouTube Shorts", "Instagram Reels", "YouTube"]).default("TikTok"),
      kata_kunci: z.string().optional(),
      gaya: z.enum(["penasaran", "dramatis", "informatif", "komunitas"]).default("penasaran")
    }
  }, async ({ topik, platform, kata_kunci, gaya }) => ({
    content: [{
      type: "text",
      text: `${guidance}
Buat paket upload untuk: ${topik}
Platform: ${platform}
Kata kunci: ${kata_kunci || "Persib Bandung, Maung Bandung, Bobotoh"}
Gaya: ${gaya}

Hasilkan:
1. Lima judul.
2. Dua caption.
3. Deskripsi.
4. Delapan sampai dua belas hashtag.
5. Brief thumbnail maksimal lima kata.
6. Komentar pin.
7. CTA.

Jangan membuat klaim yang tidak ada dalam konten.`
    }]
  }));

  server.registerTool("persib_bank_fakta", {
    description: "Menampilkan bank 10 fakta dasar Persib beserta catatan verifikasi.",
    inputSchema: {
      nomor: z.number().int().min(1).max(10).optional()
    }
  }, async ({ nomor }) => {
    const selected = facts
      .map((f, i) => ({ nomor: i + 1, f }))
      .filter(x => !nomor || x.nomor === nomor);

    return {
      content: [{
        type: "text",
        text: `${guidance}\n\n${selected.map(x =>
          `${x.nomor}. ${x.f[0]}\nKlaim: ${x.f[1]}\nVerifikasi: ${x.f[2]}`
        ).join("\n\n")}`
      }]
    };
  });

  server.registerTool("persib_cek_naskah", {
    description: "Mengaudit klaim dan redaksi naskah Persib.",
    inputSchema: {
      naskah: z.string(),
      sumber: z.string().optional()
    }
  }, async ({ naskah, sumber }) => ({
    content: [{
      type: "text",
      text: `${guidance}
Audit naskah berikut:

NASKAH:
${naskah}

SUMBER:
${sumber || "Tidak diberikan."}

Buat audit yang berisi:
- Klaim.
- Status: didukung, perlu sumber, berpotensi keliru, atau opini.
- Bukti yang dibutuhkan.
- Saran redaksi.

Periksa tanggal, skor, pemain, gelar, statistik, transfer, kutipan, dan kompetisi.

Akhiri dengan versi naskah yang lebih aman tanpa menambah fakta baru.`
    }]
  }));

  server.registerTool("persib_kalender_konten", {
    description: "Membuat kalender konten Persib 7 sampai 30 hari.",
    inputSchema: {
      jumlah_hari: z.number().int().min(7).max(30).default(14),
      frekuensi_per_hari: z.number().int().min(1).max(3).default(1),
      fokus: z.string().default("sejarah, fakta, pemain, suporter, edukasi sepak bola")
    }
  }, async ({ jumlah_hari, frekuensi_per_hari, fokus }) => ({
    content: [{
      type: "text",
      text: `${guidance}
Buat kalender konten selama ${jumlah_hari} hari.
Frekuensi: ${frekuensi_per_hari} konten per hari.
Fokus: ${fokus}

Buat tabel berisi:
- Hari.
- Ide konten.
- Hook.
- Format dan durasi.
- Aset visual.
- CTA.
- Status verifikasi.

Jangan mengarang jadwal pertandingan atau berita terbaru.`
    }]
  }));

  return server;
}

const mcpHandler = createMcpHandler(makeServer, {
  onerror(error) {
    console.error(
      "MCP handler error:",
      error.stack || error.message
    );
  }
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "persib-content-studio-mcp"
      });
    }

    if (url.pathname === "/mcp") {
      if (env.MCP_API_KEY) {
        const auth = request.headers.get("Authorization") || "";
        if (auth !== `Bearer ${env.MCP_API_KEY}`) {
          return Response.json(
            { error: "Unauthorized" },
            { status: 401 }
          );
        }
      }

      return mcpHandler(request, env, ctx);
    }

    return new Response("Not Found", { status: 404 });
  }
};
    
