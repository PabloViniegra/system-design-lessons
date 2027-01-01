#!/usr/bin/env bash
# Regenera public/og/ con el servidor de desarrollo en marcha. Con argumentos, solo esas páginas.
set -euo pipefail
cd "$(dirname "$0")/.."

export OG_BASE="${OG_BASE:-http://localhost:4321/system-design-lessons}"
export CHROME="${CHROME:-google-chrome}"

if ! command -v "$CHROME" >/dev/null; then
	echo "No se encuentra «$CHROME». Indica el navegador con CHROME=/ruta/a/chrome." >&2
	exit 1
fi

OG_TMP="$(mktemp -d)"
export OG_TMP
trap 'rm -rf "$OG_TMP"' EXIT

capture() {
	set -euo pipefail
	curl --fail --silent --show-error --output /dev/null "$OG_BASE/og/$1/"
	"$CHROME" --headless=new --user-data-dir="$OG_TMP/$1" --force-prefers-reduced-motion --hide-scrollbars \
		--force-device-scale-factor=0.78125 --window-size=1536,806 --virtual-time-budget=6000 \
		--screenshot="$OG_TMP/$1.png" "$OG_BASE/og/$1/" 2>"$OG_TMP/$1.log" || true

	if [ ! -s "$OG_TMP/$1.png" ]; then
		echo "No se ha podido capturar «$1»:" >&2
		cat "$OG_TMP/$1.log" >&2
		return 1
	fi

	mv "$OG_TMP/$1.png" "public/og/$1.png"
	echo "$1"
}
export -f capture

if [ $# -eq 0 ]; then
	set -- $(basename -s .md src/content/lessons/*.md)
fi

mkdir -p public/og
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'capture "$1"' _ {}
