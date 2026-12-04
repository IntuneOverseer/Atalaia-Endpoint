#!/usr/bin/env bash
# =============================================================================
# Atalaia Endpoint · Inventário somente leitura do Linux em JSON (SO, hardware, pacotes)
# Atalaia Endpoint · Read-only Linux inventory as JSON
# PT: Não altera nada. Não precisa de root (alguns campos ficam vazios sem root).
# Uso / Usage:  ./atalaia-inventory.sh  [--out /caminho/arquivo.json]
# =============================================================================
set -euo pipefail
OUT=""
[[ ${1:-} == --out ]] && OUT="${2:-}"

json_esc() { sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/\t/ /g'; }
val() { printf '%s' "$1" | json_esc; }

. /etc/os-release
host="$(hostname)"
ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
cpu="$(awk -F: '/model name/{gsub(/^ +/,"",$2); print $2; exit}' /proc/cpuinfo)"
ram="$(awk '/MemTotal/{printf "%d", $2/1048576+0.5}' /proc/meminfo)"
read -r disk free < <(df -BG / | awk 'NR==2{gsub("G","",$2); gsub("G","",$4); print $2, $4}')
model="$(cat /sys/class/dmi/id/sys_vendor 2>/dev/null || true) $(cat /sys/class/dmi/id/product_name 2>/dev/null || true)"
serial="$(cat /sys/class/dmi/id/product_serial 2>/dev/null || true)"
user="$(who 2>/dev/null | awk 'NR==1{print $1}')"

if command -v dpkg-query >/dev/null; then
  pk="$(dpkg-query -W -f='${Package}\t${Version}\n' | sort)"
else
  pk="$(rpm -qa --qf '%{NAME}\t%{VERSION}-%{RELEASE}\n' | sort)"
fi
software="$(printf '%s\n' "$pk" | awk -F'\t' 'NF==2{gsub(/\\/,"\\\\",$1); gsub(/"/,"\\\"",$1); printf "%s{\"name\":\"%s\",\"version\":\"%s\"}", (n++?",":""), $1, $2}')"
reboot=false; [[ -f /var/run/reboot-required ]] && reboot=true

json="{\"schema\":\"atalaia.endpoint/1\",\"collected\":\"$(date -Is)\",\"name\":\"$(val "$host")\",\"fam\":\"linux\",\"os\":\"$(val "$PRETTY_NAME")\",\"kernel\":\"$(uname -r)\",\"user\":\"$(val "$user")\",\"ip\":\"$ip\",\"model\":\"$(val "$model")\",\"serial\":\"$(val "$serial")\",\"cpu\":\"$(val "$cpu")\",\"ramGB\":${ram:-0},\"diskGB\":${disk:-0},\"freeGB\":${free:-0},\"rebootRequired\":$reboot,\"software\":[${software}]}"
if [[ -n $OUT ]]; then printf '%s\n' "$json" > "$OUT"; echo "Inventário gravado em $OUT"; else printf '%s\n' "$json"; fi
