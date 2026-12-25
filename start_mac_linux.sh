#!/bin/sh
cd "$(dirname "$0")"
command -v node >/dev/null 2>&1 || { echo "请先安装 Node.js: https://nodejs.org / Please install Node.js first"; exit 1; }
exec node server.js
