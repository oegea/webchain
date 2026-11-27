#!/bin/sh
# Instala (o quita) la app Webchain en un Ledger Nano S Plus conectado por USB, con la herramienta oficial de Ledger
# (ledgerblue). Lo sirve la propia red; el asistente «Usar un Ledger» de la web da la orden exacta:
#
#   curl -fsSL <red>/ledger-app/install.sh | sh -s -- <red> <huella del fichero>
#   curl -fsSL <red>/ledger-app/install.sh | sh -s -- <red> uninstall
#
# Qué hace: prepara un Python aparte (~/.webchain-ledger) con ledgerblue en una versión fija, descarga
# <red>/ledger-app/webchain.apdu, comprueba su huella SHA-256 y lo envía al aparato por el canal seguro de Ledger.
# No pide ni toca la frase de recuperación. Lo que hay que aceptar en el aparato lo explica la web.
#
# Installs (or removes) the Webchain app on a Ledger Nano S Plus over USB with Ledger's own loader (ledgerblue).
set -eu
LEDGERBLUE=0.1.58      # versión con la que se estudió el proceso (ledger/INSTALL-RESEARCH.md)
TARGET_ID=0x33100004   # Nano S Plus
ORIGIN="${1:-}"; WHAT="${2:-}"
[ -n "$ORIGIN" ] && [ -n "$WHAT" ] || { echo "Uso / usage: install.sh <red> <sha256 | uninstall>"; exit 2; }
ORIGIN="${ORIGIN%/}"
VENV="$HOME/.webchain-ledger"
say() { printf '\n== %s\n' "$1"; }
die() { printf '\n!! %s\n' "$1" >&2; exit 1; }

command -v python3 >/dev/null 2>&1 || die "Falta Python 3 / Python 3 is missing. macOS: xcode-select --install · Linux: sudo apt install python3 python3-venv"

say "1/3 Preparando el instalador de Ledger / Preparing Ledger's loader (ledgerblue $LEDGERBLUE)"
[ -x "$VENV/bin/python" ] || python3 -m venv "$VENV" || die "No se pudo crear $VENV. Linux: sudo apt install python3-venv"
"$VENV/bin/python" -c "import ledgerblue, importlib.metadata as m, sys; sys.exit(m.version('ledgerblue') != '$LEDGERBLUE')" 2>/dev/null \
  || "$VENV/bin/pip" install --quiet --disable-pip-version-check "ledgerblue==$LEDGERBLUE" || die "No se pudo instalar ledgerblue / could not install ledgerblue"

if [ "$WHAT" = uninstall ]; then
  say "Quitando Webchain / Removing Webchain: acepta en el Ledger / accept on the device"
  "$VENV/bin/python" -m ledgerblue.deleteApp --targetId "$TARGET_ID" --appName Webchain || die "No se pudo quitar / could not remove"
  say "Quitada / Removed"; exit 0
fi

say "2/3 Descargando la app / Downloading the app"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
curl -fsSL "$ORIGIN/ledger-app/webchain.apdu" -o "$TMP/webchain.apdu" || die "No se pudo descargar / download failed: $ORIGIN/ledger-app/webchain.apdu"
HAVE=$( (sha256sum "$TMP/webchain.apdu" 2>/dev/null || shasum -a 256 "$TMP/webchain.apdu") | cut -d' ' -f1)
[ "$HAVE" = "$WHAT" ] || die "La huella no coincide: no se instala nada / checksum mismatch, nothing installed ($HAVE)"

say "3/3 Instalando: mira tu Ledger y acepta / Installing: look at your Ledger and accept"
echo "   1. «Allow unsafe manager»  2. «Install app Webchain» (compara el identificador con la web)  3. PIN"
"$VENV/bin/python" -m ledgerblue.runScript --scp --targetId "$TARGET_ID" --fileName "$TMP/webchain.apdu" \
  || die "La instalación ha fallado / installation failed. ¿Ledger desbloqueado, en el panel, y Ledger Live cerrado? La web explica cada código de error."
say "INSTALADA / INSTALLED. Abre «Webchain» en tu Ledger y vuelve a la web / Open «Webchain» on your Ledger and go back to the web."
