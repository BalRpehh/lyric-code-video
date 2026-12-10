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

## 📥 Instalasi

### 1. Yang kamu butuhkan

| Kebutuhan | Wajib? | Catatan |
| --- | --- | --- |
| **Python 3.9+** | ✅ Ya | [Unduh Python](https://www.python.org/downloads/). Di Windows, centang **"Add Python to PATH"** saat instalasi. |
| **Koneksi internet** | ✅ Saat pertama kali jalan | Dipakai untuk mengunduh Chromium, ffmpeg, dan model Whisper secara otomatis. |
| **Git** | Opsional | Hanya perlu kalau mengunduh dengan `git clone`. Bisa pakai ZIP saja. |
| Playwright + Chromium, ffmpeg, Whisper | 🤖 Otomatis | Diinstal saat pertama kali dijalankan. Langkah manual ada di bawah kalau ada yang gagal. |

Cek dulu versi Python-mu:

```bash
python --version      # Windows
python3 --version     # macOS / Linux
```

> Di macOS dan Linux, pakai `python3` dan `pip3` di setiap tempat yang di README ini tertulis `python` dan `pip`. Di Windows kamu juga bisa memakai `py`.

### 2. Unduh proyeknya

**Opsi A: Git (disarankan, mudah di-update)**

```bash
git clone https://github.com/BalRpehh/lyric-code-video.git
cd lyric-code-video
```

**Opsi B: ZIP (tanpa Git)**

1. Buka [halaman repositori](https://github.com/BalRpehh/lyric-code-video).
2. Klik tombol hijau **Code**, lalu **Download ZIP**.
3. Ekstrak ZIP-nya dan buka terminal di dalam folder hasil ekstrak (`lyric-code-video-main`).

### 3. Buat virtual environment (disarankan)

Virtual environment menjaga paket proyek ini tetap terpisah dari sistem lainnya.

**Windows (PowerShell)**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

> Kalau PowerShell memblokir skripnya, jalankan dulu `Set-ExecutionPolicy -Scope Process Bypass`, lalu aktifkan lagi. Di Command Prompt (CMD) pakai `.venv\Scripts\activate.bat`.

**macOS / Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Kalau berhasil, tampilan terminal-mu diawali `(.venv)`.

### 4. Instal dependensi

```bash
pip install -r requirements.txt
```

> Playwright + Chromium, ffmpeg, dan Whisper disiapkan otomatis saat pipeline pertama kali dijalankan, jadi proses pertama akan lebih lama. Itu normal.

### 5. Instal manual (hanya kalau otomatisnya gagal)

**ffmpeg**

| Sistem | Perintah |
| --- | --- |
| Windows | `winget install ffmpeg` |
| macOS | `brew install ffmpeg` |
| Ubuntu / Debian | `sudo apt update && sudo apt install ffmpeg` |

Cek dengan `ffmpeg -version`.

**Playwright + Chromium**

```bash
pip install playwright
playwright install chromium
```

Di Linux kamu mungkin juga butuh pustaka sistem: `playwright install-deps chromium`.

### 6. Pastikan instalasinya berhasil

```bash
python scripts/pipeline.py presets
```

Kalau daftar preset muncul, berarti siap dipakai. Mau cek lebih menyeluruh? Jalankan `pip install -r requirements-dev.txt` lalu `python tests/smoke.py`, yang merender semua preset.

### 7. Update ke versi terbaru

```bash
git pull
pip install -r requirements.txt
```

Kalau tadi memakai ZIP, unduh lagi dan ganti folder lamanya.

### Pemecahan masalah

| Masalah | Solusi |
| --- | --- |
| `python` tidak dikenali | Instal ulang Python dengan **Add Python to PATH** dicentang, atau coba `py` (Windows) / `python3` (macOS, Linux). |
| `pip` tidak dikenali | Pakai `python -m pip install -r requirements.txt`. |
| `ffmpeg` tidak ditemukan | Instal dengan tabel di langkah 5, lalu **restart terminal**. |
| Error Chromium / Playwright | Jalankan `playwright install chromium` (dan `playwright install-deps chromium` di Linux). |
| Proses pertama sangat lama atau terlihat macet | Sedang mengunduh Chromium dan model Whisper. Tunggu saja dan jaga internet tetap menyala. |
| Path lagu yang ada spasinya gagal | Apit path dengan tanda kutip: `"lagu saya.mp3"`. |
| Kata di video salah | Pakai `--lyrics lirik.txt --lang id` (atau `en`) supaya kata-katamu sendiri yang dipakai. |
| Font tampil berbeda | Taruh file `.ttf` JetBrains Mono di `resources/engine/fonts/`. |

Masih bermasalah? [Buka issue](https://github.com/BalRpehh/lyric-code-video/issues) dan sertakan OS, versi Python, dan pesan error lengkapnya.

---

## 🚀 Mulai cepat

Sudah selesai [instalasi](#-instalasi)? Tinggal tiga perintah:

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

## 🌐 Pakai di browser (bisa di HP)

Tanpa Python, tanpa instal. Buka aplikasi web, pilih lagu, tempel lirik, ketuk mengikuti lagu, lalu ekspor `.mp4`:

**https://balrpehh.github.io/lyric-code-video/web/**

| | Aplikasi web | Command line / skill agent |
| --- | --- | --- |
| Instalasi | tidak ada | Python + dependensi |
| HP | ✅ (disarankan Chrome Android) | ❌ |
| Timing kata | ketuk (akurat), Otomatis (Whisper, pakai GPU kalau tersedia) atau Rata | otomatis dengan Whisper |
| Kualitas | 540p / 720p / 1080p, dirender di browser | 1080p, dirender ffmpeg |

Semua berjalan di perangkatmu, tidak ada yang diunggah. Biarkan layar tetap menyala saat merender. Browser perlu WebCodecs (Chrome, Edge, Chrome Android atau Safari terbaru).

Timing Otomatis menjalankan Whisper di WebGPU kalau didukung (kalau tidak, WASM; adapter GPU software dilewati), dengan model tiny/base/small dan pilihan perangkat Otomatis/CPU/GPU. Tempel lirik asli dulu: Auto hanya menyamakan timing-nya dengan lagu dan tidak menulis ulang lirik, karena Whisper sering salah dengar nyanyian. Whisper berjalan dalam potongan 15 detik, bukan satu jendela 30 detik: jendela 30 detik sering berubah menjadi `[MUSIK]` pada nyanyian dan kehilangan bait awal, sedangkan potongan 15 detik menjaga suara vokal tetap dominan; kata-katanya digabung sebelum pencocokan. Untuk nyanyian, small adalah model yang andal (base lebih cepat tapi sering melewatkan kata). Di GPU, encoder berjalan presisi penuh dan decoder q4, lalu otomatis pindah ke CPU kalau satu potongan terlalu lambat. Prosesnya berjalan di Web Worker, jadi halaman tetap responsif dan bisa dibatalkan saat berjalan; baris progres menunjukkan waktu berjalan, model, serta GPU/CPU. Awal kata digeser ke onset audio terdekat, kata lirik yang mirip tetap dicocokkan, dan animasi mengetik mengikuti waktu tiap kata, bukan dibagi rata sepanjang frasa. Setelah berhasil, metode timing otomatis pindah ke Auto; mengubah lirik atau rentang klip menghapus hasilnya supaya timing lama tidak ikut diekspor.

> Mau di-host sendiri: *Settings → Pages → Deploy from a branch → `main` / `(root)`*, lalu buka `/web/`.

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
