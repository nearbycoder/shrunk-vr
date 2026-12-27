#!/bin/sh
# One local compiler per checkout, no shell profile edits.
set -eu
cd "$(dirname "$0")/.."
case "$(uname -sm)" in
  'Darwin arm64') platform=macos-arm64; sha=092cfc0b1a1b47b59e237d0ccf419a0c39ccc57e2f88b348fea947490574fac7 ;;
  'Linux x86_64') platform=linux-x86_64; sha=e17a873659d8efbc8b772a50fdfda5d4caa34918f03d69b7bbc519028aceda94 ;;
  'Linux aarch64') platform=linux-arm64; sha=668b100fa33ad18a6ecd06977bf758c0c24eccdcdf2ea8f813d37d83c7f483d9 ;;
  *) echo 'Blood 0.0.24 distributes binaries for macOS arm64 and Linux x86_64/arm64.' >&2; exit 1 ;;
esac
export PATH="$PWD/.work/blood:/opt/homebrew/opt/lld/bin:$HOME/.blood/bin:$PATH"
if ! command -v clang >/dev/null || ! command -v wasm-ld >/dev/null; then
  echo 'Install clang 19+ and lld (wasm-ld) first. See CONTRIBUTING.md.' >&2
  exit 1
fi
if ! blood --version 2>/dev/null | grep -q 'blood 0\.0\.24 '; then
  mkdir -p .work/blood
  archive=.work/blood-0.0.24-$platform.tar.gz
  curl --retry 3 -fsSL "https://github.com/anomalyco/blood/releases/download/v0.0.24/blood-0.0.24-$platform.tar.gz" -o "$archive"
  if command -v sha256sum >/dev/null; then echo "$sha  $archive" | sha256sum -c -
  else echo "$sha  $archive" | shasum -a 256 -c -
  fi
  tar -xzf "$archive" -C .work/blood
fi
blood --version
blood pkg fetch
