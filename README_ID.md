<div align="center">

# 🎵 lyric-code-video

**Ubah lagu apa pun jadi video vertikal di mana liriknya diketik sebagai kode.**

Kata demi kata sinkron dengan musik, di dalam editor gelap (atau terang, neon, retro...) dengan kamera miring, efek zoom-out, dan glitch.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Python](https://img.shields.io/badge/python-3.9%2B-blue.svg)
![Output](https://img.shields.io/badge/output-1080x1920%20%40%2030fps-purple.svg)
![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)

[English](README.md) · [Bahasa Indonesia](README_ID.md)

<img src="docs/gallery.jpg" alt="Galeri 15 preset" width="100%">

<!-- TIPS: taruh GIF atau MP4 demo di sini, misalnya docs/demo.gif, lalu hapus tanda komentar:
<img src="docs/demo.gif" alt="Demo" width="320">
-->

</div>

---

## ✨ Fitur

- 🎨 **15 preset**: VS Code dark, glitch, light, Dracula, Nord, Gruvbox, Monokai, synthwave, cyberpunk, jendela macOS, pastel, terminal, Matrix, amber CRT, Vim. Lihat [semua preset](references/presets.md).
- 🎯 **Sinkron per kata**: pengenalan suara ([Whisper](https://github.com/openai/whisper)) mencari kapan setiap kata dinyanyikan. Kalau kamu memberikan lirik, **kata-katamu yang dipakai** dan hanya waktunya yang diambil dari audio.
- 🎬 **Efek sinematik**: kamera miring, zoom-out, glitch, garis error, highlight, dan popup autocomplete.
- ⚡ **Satu perintah per tahap**: tanpa video editor. Hasilnya `.mp4` 1080x1920, 30 fps, lengkap dengan audio, siap untuk TikTok, Reels, dan Shorts.
- 🤖 **Bisa jadi skill agent** untuk coding agent (Google Antigravity, Claude Code) atau dipakai sebagai **command line tool** biasa.
- 💻 **Lintas platform**: Windows, macOS, dan Linux.
- 🛠️ **Mudah dimodifikasi**: edit `story.json` untuk mengubah teks kode dan efek, atau timpa nilai gaya apa pun.

---

## 🚀 Mulai cepat

**Kebutuhan:** Python 3.9+. Sisanya (Playwright + Chromium, ffmpeg, Whisper) diinstal otomatis saat pertama kali dijalankan.

```bash
# 1) Prepare: mentranskripsi hanya bagian lagu yang dipilih,
#    menyelaraskan liriknya (opsional) dan membuat draf kode
python scripts/pipeline.py prepare "lagu.mp3" --start 63 --dur 20 --preset dracula --lyrics lirik.txt --lang id

# 2) Cek tampilan: membuat enam gambar diam (look/sheet.png) + preview 8 detik
python scripts/pipeline.py render --workdir "video-lagu" --preview

# 3) Video akhir -> video-lagu/out.mp4
python scripts/pipeline.py render --workdir "video-lagu"
```

| Opsi | Arti |
| --- | --- |
| `--start` | Detik ke berapa klip dimulai |
| `--dur` | Panjang klip dalam detik (**20 sampai 45 detik paling bagus**) |
| `--preset` | Tema tampilan (lihat daftarnya dengan `python scripts/pipeline.py presets`) |
| `--lyrics` | File teks berisi liriknya (opsional, tapi disarankan) |
| `--lang` | Kode bahasa lagu (misalnya `en`, `id`) |

> 💡 Di antara langkah 1 dan 2 kamu bisa mengedit `video-lagu/story.json` untuk memperbagus teks kodenya. Cukup jaga agar rentang kata `"w"` tidak berubah.

---

## 🤖 Dipakai sebagai skill agent

Salin folder ini (yang berisi `SKILL.md`) ke:

| Agent | Project | Global |
| --- | --- | --- |
| Google Antigravity | `.agents/skills/lyric-code-video/` | `~/.gemini/config/skills/lyric-code-video/` |
| Claude Code | `.claude/skills/lyric-code-video/` | `~/.claude/skills/lyric-code-video/` |

Cek dokumentasi agent-mu kalau versinya memakai path yang berbeda. Lalu taruh mp3 (dan liriknya) di project dan minta, misalnya:

> Pakai skill lyric-code-video. Lagu: lagu.mp3, preset synthwave, bagian 1:03-1:23, bahasa Indonesia.

Agent akan menjalankan pipeline, menulis kode yang lebih bagus untuk liriknya (lihat [`references/lyric-to-code.md`](references/lyric-to-code.md)), memeriksa look sheet, lalu merender videonya.

---

## ⚙️ Cara kerja

```
lagu.mp3 ──► transkripsi (hanya bagian terpilih) ──► kata + waktu ─┐
lirik.txt ──► diselaraskan ke audio ───────────────────────────────┤
                                                                   ▼
                   draft_story.py: lirik -> kode (per keluarga preset)  ──► story.json  (edit aku)
                                                                   ▼
                   build_project.py: waktu + preset -> project.json
                                                                   ▼
   engine.js (fungsi murni dari waktu) ──► screenshot Playwright ──► ffmpeg + audio ──► out.mp4
```

`engine.js` bisa merender frame mana pun hanya dari `project.json`, jadi engine yang sama juga bisa jalan di Remotion (`resources/remotion-template`, eksperimental, belum tercakup CI).

---

## 🎛️ Kustomisasi

- **Teks kode dan efek**: edit `story.json` ([skema](references/story-schema.md)). Kamu bisa mengatur chunk, garis error `err`, highlight `hl`, event autocomplete / glitch / bug, dan jendela zoom-out.
- **Tampilan**: field `style` menimpa nilai preset apa pun (warna, ukuran font, kemiringan, glow...). Lihat [styles](references/styles.md).
- **Preset baru**: tambahkan entri ke `resources/engine/presets.json` ([caranya](CONTRIBUTING.md)).
- **Font**: taruh file `.ttf` JetBrains Mono di `resources/engine/fonts/` untuk tampilan yang persis. Kalau tidak, font monospace sistem yang dipakai.

---

## 🎯 Tips biar hasilnya maksimal

1. **Selalu pakai `--lyrics` dan `--lang`.** Pengenalan suara pada musik yang keras bisa salah dengar, dan ini memperbaiki sebagian besar masalahnya.
2. **Pilih 20 sampai 45 detik terbaik**, biasanya bagian hook atau reff.
3. **Jalankan cek tampilan** (`--preview`) sebelum render akhir supaya hemat waktu.
4. **Poles `story.json` secara manual**: beberapa error, highlight, dan glitch di tempat yang pas bikin video terasa jauh lebih hidup.
5. **Coba beberapa preset.** Lagu yang sama terlihat sangat berbeda di `dracula`, `synthwave`, dan `matrix`.

---

## 📁 Struktur proyek

```
SKILL.md                       instruksi agent (alur kerja, aturan)
scripts/                       pipeline.py, transcribe.py, align_lyrics.py, draft_story.py,
                               build_project.py, render_fallback.py, ...
resources/engine/              engine.js, presets.json, index.html
resources/remotion-template/   proyek Remotion opsional yang memakai engine yang sama
references/                    preset, skema story, panduan lirik-ke-kode, catatan gaya
examples/                      contoh lirik + story karangan
tests/smoke.py                 merender semua preset dan memeriksa hasilnya
```

---

## 🧪 Tes

`tests/smoke.py` merender semua preset dan memeriksa hasilnya.

```bash
pip install -r requirements-dev.txt
python tests/smoke.py
```

---

## 🤝 Berkontribusi

Kontribusi sangat diterima, terutama **preset baru**, perbaikan bug, dan draf lirik-ke-kode yang lebih baik. Baca dulu [CONTRIBUTING.md](CONTRIBUTING.md), dan lihat [CHANGELOG](CHANGELOG.md) untuk riwayat perubahan.

---

## ⚖️ Catatan hukum

- Kamu bertanggung jawab memastikan punya hak atas musik dan lirik yang dipakai di video. Contoh di repo ini memakai lirik karangan.
- Tidak berafiliasi dengan produk editor atau terminal mana pun. Tampilannya terinspirasi dari tema-tema yang umum.

---

## 📄 Lisensi

Dirilis dengan [Lisensi MIT](LICENSE).

<div align="center">

Kalau proyek ini berguna buatmu, jangan lupa kasih ⭐

</div>
