#!/bin/sh
# 發布或退回穩定版。用法見 README.md
set -eu
cd "$(dirname "$0")"
cmd="${1:-}"; v="${2:-}"
echo "$v" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || { echo "請給版號，例如：sh release.sh publish 1.0.1"; exit 1; }
FILES="index.html figure.js kinds.js panels.js more.js free.js tikz.js editor.js render.js export.js app.js"
put() { mkdir -p "$2"; for f in $FILES; do [ ! -f "$1/$f" ] || cp "$1/$f" "$2/$f"; done; }
case "$cmd" in
  publish)
    [ ! -e "versions/$v" ] || { echo "$v 已經發布過，請換新的版號"; exit 1; }
    sed -e "s/?v=[0-9.]*\"/?v=$v\"/g" -e "s/<span id=\"ver\">[^<]*</<span id=\"ver\">$v</" test/index.html > test/index.new
    mv test/index.new test/index.html
    put test "versions/$v"; put test stable; echo "穩定版換成 $v" ;;
  restore)
    [ -d "versions/$v" ] || { echo "沒有 $v 這個版本"; exit 1; }
    put "versions/$v" stable; echo "穩定版退回 $v" ;;
  *) echo "用法：sh release.sh publish 1.0.1，或 sh release.sh restore 1.0.0"; exit 1 ;;
esac
