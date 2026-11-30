# video-kartun

- Sesi baru: `bash setup.sh`
- Kecepatan di mesin 2 CPU: sekitar 9,5 dtk/frame (penuh) atau 5,2 dtk/frame dengan props `post.dpr=0.6667`. Render bertahap per potongan.
- Suara: taruh rekaman, lalu `python3 tools/align.py rekaman.m4a --script naskah.txt --out voice/words.json`
- Teks layar: src/captions/Captions.tsx (props `words`)
- Gambar diam: `node scripts/bridge-stills.mjs out/s 30,400 0.35`
- Musik/SFX: audio/mix.py (masih berisi linimasa cerita contoh, sesuaikan per cerita)
- Adegan contoh: src/videos/bridge (template MIT, lihat LICENSE.template)
- public/bridge/kenney/*.glb belum ada
- GitHub Actions: ubah render.json di cabang claude/render lalu push, atau Run workflow setelah ada di main.
