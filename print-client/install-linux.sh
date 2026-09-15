#!/usr/bin/env sh
set -eu

APP_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
SERVICE_FILE="$HOME/.config/systemd/user/cheiro-print-client.service"

cd "$APP_DIR"
[ -f config.json ] || cp config.example.json config.json
npm install --omit=dev

mkdir -p "$(dirname "$SERVICE_FILE")"
cat > "$SERVICE_FILE" <<EOF
[Unit]
Description=Cheiro Print Client

[Service]
WorkingDirectory=$APP_DIR
ExecStart=$(command -v node) $APP_DIR/src/server.js
Restart=always
RestartSec=3

[Install]
WantedBy=default.target
EOF

systemctl --user daemon-reload
systemctl --user enable --now cheiro-print-client.service
echo "Cliente instalado e iniciado em http://127.0.0.1:49731"
