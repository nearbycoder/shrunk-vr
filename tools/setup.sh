#!/bin/sh
# One local compiler per checkout, no shell profile edits.
set -eu
cd "$(dirname "$0")/.."
case "$(uname -sm)" in
  'Darwin arm64') platform=macos-arm64; sha=67037f4b13d6e8eacfd9f320dac2a02f9f6fe393263bed06d02ba281db2d9ee1 ;;
  'Linux x86_64') platform=linux-x86_64; sha=6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b ;;
  'Linux aarch64') platform=linux-arm64; sha=657610f36a2c0b04148a651f2f1308f58ef304e11f2991a4b7e0ad2207db1bce ;;
  *) echo 'Blood 0.0.28 distributes binaries for macOS arm64 and Linux x86_64/arm64.' >&2; exit 1 ;;
esac
export PATH="$PWD/.work/blood:/opt/homebrew/opt/lld/bin:$HOME/.blood/bin:$PATH"
if ! command -v clang >/dev/null || ! command -v wasm-ld >/dev/null; then
  echo 'Install clang 19+ and lld (wasm-ld) first. See CONTRIBUTING.md.' >&2
  exit 1
fi
if ! blood --version 2>/dev/null | grep -q 'blood 0\.0\.28 '; then
  mkdir -p .work/blood
  archive=.work/blood-0.0.28-$platform.tar.gz
  curl --retry 3 -fsSL "https://github.com/anomalyco/blood/releases/download/v0.0.28/blood-0.0.28-$platform.tar.gz" -o "$archive"
  if command -v sha256sum >/dev/null; then echo "$sha  $archive" | sha256sum -c -
  else echo "$sha  $archive" | shasum -a 256 -c -
  fi
  tar -xzf "$archive" -C .work/blood
fi
blood --version
blood pkg fetch
