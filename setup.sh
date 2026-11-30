#!/usr/bin/env bash
# Pasang ulang semua alat di sesi baru: bash setup.sh (jalankan dari folder proyek)
set -euo pipefail
cd "$(dirname "$0")"
npm ci --no-audit --no-fund
pip install --break-system-packages -q sherpa-onnx==2.0.3 numpy scipy Pillow
M=$HOME/models; N=sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12
mkdir -p "$M"
[ -d "$M/$N" ] || curl -sSfL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$N.tar.bz2 | tar xj -C "$M"
SHELLBIN=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
sed -i "s#process.env.CHROME || \"[^\"]*\"#process.env.CHROME || \"$SHELLBIN\"#" scripts/bridge-stills.mjs
echo "SIAP"
