#!/bin/sh
# One local compiler per checkout, no shell profile edits.
set -eu
cd "$(dirname "$0")/.."
case "$(uname -sm)" in
  'Darwin arm64') platform=macos-arm64; sha=7cbb55dae59d7224e2d1fb1c6a204a4d360105c258f7a8a0e463637ced922128 ;;
  'Linux x86_64') platform=linux-x86_64; sha=1ed9c1a22f26a5de04901a0cd2ac4e5dc86fc74dc1151231d30cc01f88a1b9c8 ;;
  'Linux aarch64') platform=linux-arm64; sha=248d179c4d42c238a05ab8508b5de2c9ee32782290532274e8056393e46d1e90 ;;
  *) echo 'Blood 0.0.19 distributes binaries for macOS arm64 and Linux x86_64/arm64.' >&2; exit 1 ;;
esac
export PATH="$PWD/.work/blood:/opt/homebrew/opt/lld/bin:$HOME/.blood/bin:$PATH"
if ! command -v clang >/dev/null || ! command -v wasm-ld >/dev/null; then
  echo 'Install clang 19+ and lld (wasm-ld) first. See CONTRIBUTING.md.' >&2
  exit 1
fi
if ! blood --version 2>/dev/null | grep -q 'blood 0\.0\.19 '; then
  mkdir -p .work/blood
  archive=.work/blood-0.0.19-$platform.tar.gz
  curl --retry 3 -fsSL "https://github.com/anomalyco/blood/releases/download/v0.0.19/blood-0.0.19-$platform.tar.gz" -o "$archive"
  if command -v sha256sum >/dev/null; then echo "$sha  $archive" | sha256sum -c -
  else echo "$sha  $archive" | shasum -a 256 -c -
  fi
  tar -xzf "$archive" -C .work/blood
fi
blood --version
blood pkg fetch
