#!/usr/bin/env bash
set -eu
root="$(pwd)"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
cd "$scratch"
curl -fsSL --retry 3 https://raw.githubusercontent.com/cran/synbreedData/c0715272a2a0e1cdc7a23410f5d2b9aaaced1134/data/cattle.RData -o cattle.RData
curl -fsSL --retry 3 https://raw.githubusercontent.com/cran/adegenet/180eb09c09113fe1a6441510a82db6b117959aab/data/microbov.rda -o microbov.rda
curl -fsSL --retry 3 https://raw.githubusercontent.com/sshil1/bbg-mitogenome-numt/8bde3308cf6b111b9ee66890e0ead8592e9e91bd/results/network/bbg_dloop_popart_DATA_block.nex -o goat.nex
echo '6cc1384c20cfbb52cbc3f0b43cc9832e211fad2dac030a251012189fc7f7f102  cattle.RData
582ab453e4893466b4e8986cb055284b8a75fa14df76176bbc1a53859dec2d42  microbov.rda' | sha256sum -c -
echo "7f213d0c18a415908c7d45a0be7a28c71d2d0e1414d9206dc7d89dc4c8531cfc  goat.nex" | sha256sum -c -
Rscript "$root/benchmarks/reference.R"
node "$root/benchmarks/verify.cjs"
if [ "${PYTHON_CHECK:-0}" = 1 ]; then
  python "$root/benchmarks/prepare.py"
  cd livest
  node "$root/benchmarks/verify.cjs"
fi
