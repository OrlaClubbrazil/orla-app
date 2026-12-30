#!/bin/sh
# Roda a varredura em 3 partes e o fluxo ao mesmo tempo. Uso: sh consultoria/testes/paralelo.sh
cd "$(dirname "$0")" || exit 1; T=$(mktemp -d); F=0
for p in 0 1/3 2/3 3/3; do n=$(echo $p | tr / _); (PARTE=$p node testar.js > "$T/$n" 2>&1; echo $? > "$T/$n.cod") & done; wait
for n in 0 1_3 2_3 3_3; do echo "== parte $n (saída $(cat "$T/$n.cod"))"; grep -v '^    at' "$T/$n" | tail -${1:-14}; [ "$(cat "$T/$n.cod")" = 0 ] || F=1; done; rm -r "$T"; exit $F
