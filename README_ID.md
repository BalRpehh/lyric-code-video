# lyric-code-video (Bahasa Indonesia)

Mengubah lagu jadi video vertikal 9:16 di mana liriknya **diketik sebagai kode**, kata demi kata mengikuti lagu, di editor gelap (atau terang, neon, retro...) dengan kamera miring, zoom-out, dan efek glitch.

![15 preset](docs/gallery.jpg)

## Pakai lewat perintah
Butuh Python 3.9+. Sisanya (Playwright + Chromium, ffmpeg, Whisper) dipasang otomatis saat run pertama, jadi run pertama lebih lama.

```
python scripts/pipeline.py prepare "lagu.mp3" --start 63 --dur 20 --preset dracula --lyrics lirik.txt --lang id
python scripts/pipeline.py render --workdir "video-lagu" --preview     # cek tampilan: look/sheet.png
python scripts/pipeline.py render --workdir "video-lagu"               # hasil: video-lagu/out.mp4
```
`--start` dan `--dur` dalam detik (bagian lagu yang dipakai, 20-45 detik paling enak). Daftar preset: `python scripts/pipeline.py presets`, atau lihat [references/presets.md](references/presets.md).

## Pakai sebagai skill di Antigravity / Claude Code
Salin folder ini (yang ada `SKILL.md`) ke:
- Antigravity: `.agents/skills/lyric-code-video/` (per proyek) atau `~/.gemini/config/skills/lyric-code-video/` (semua proyek)
- Claude Code: `.claude/skills/lyric-code-video/` atau `~/.claude/skills/lyric-code-video/`

Lalu taruh mp3 (dan lirik kalau ada) di proyek dan tulis, misalnya:

> Pakai skill lyric-code-video. Lagu: song.mp3, preset synthwave, bagian 1:03-1:23, bahasa Indonesia.

## Catatan
- Pengenalan suara bisa salah dengar di lagu yang musiknya keras. Kasih file lirik dan `--lang id` supaya katanya tepat.
- Kamu bertanggung jawab atas hak pakai lagu dan lirik yang kamu masukkan ke video. Contoh di repo ini memakai lirik karangan sendiri.
- Template Remotion bersifat opsional dan eksperimental. Jalur utama memakai Python + Playwright + ffmpeg dan sudah dites untuk semua preset.

Lisensi: MIT.
