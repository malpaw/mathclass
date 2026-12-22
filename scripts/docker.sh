#!/bin/sh
# Runs a command in the Playwright image, so nothing but Docker is needed.
#   scripts/docker.sh npm ci
#   scripts/docker.sh npm test
set -eu
cd "$(dirname "$0")/.."
version=$(sed -n 's/.*"@playwright\/test": "\(.*\)".*/\1/p' package.json)
exec docker run --rm --init --ipc=host \
  --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD:/work" -w /work \
  "mcr.microsoft.com/playwright:v${version}-noble" "$@"
