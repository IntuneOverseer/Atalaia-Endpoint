#!/bin/bash
# =============================================================================
# Atalaia Endpoint · Inventário somente leitura do macOS em JSON (inclui FileVault e firewall)
# Atalaia Endpoint · Read-only macOS inventory as JSON (includes FileVault and firewall)
# Uso / Usage:  ./atalaia-inventory.sh [--out arquivo.json]
# =============================================================================
set -euo pipefail
OUT=""; [[ ${1:-} == --out ]] && OUT="${2:-}"
esc() { printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'; }

name="$(scutil --get ComputerName 2>/dev/null || hostname)"
osv="macOS $(sw_vers -productVersion) ($(sw_vers -buildVersion))"
hw="$(system_profiler SPHardwareDataType 2>/dev/null)"
model="$(echo "$hw" | awk -F': ' '/Model Name/{print $2; exit}')"
serial="$(echo "$hw" | awk -F': ' '/Serial Number/{print $2; exit}')"
chip="$(echo "$hw" | awk -F': ' '/Chip|Processor Name/{print $2; exit}')"
ram="$(( $(sysctl -n hw.memsize) / 1073741824 ))"
read -r disk free < <(df -g / | awk 'NR==2{print $2, $4}')
user="$(stat -f%Su /dev/console 2>/dev/null || true)"
ip="$(ipconfig getifaddr en0 2>/dev/null || true)"
fv="$(fdesetup status 2>/dev/null | grep -q 'On' && echo true || echo false)"
fw="$(/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate 2>/dev/null | grep -qi 'enabled' && echo true || echo false)"

apps="" ; n=0
while IFS= read -r -d '' app; do
  nm="$(basename "$app" .app)"
  ver="$(defaults read "$app/Contents/Info" CFBundleShortVersionString 2>/dev/null || true)"
  [[ $n -gt 0 ]] && apps+=","
  apps+="{\"name\":\"$(esc "$nm")\",\"version\":\"$(esc "$ver")\"}"; n=$((n+1))
done < <(find /Applications -maxdepth 1 -name '*.app' -print0 2>/dev/null)

json="{\"schema\":\"atalaia.endpoint/1\",\"collected\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",\"name\":\"$(esc "$name")\",\"fam\":\"mac\",\"os\":\"$osv\",\"user\":\"$(esc "$user")\",\"ip\":\"$ip\",\"model\":\"$(esc "$model")\",\"serial\":\"$serial\",\"cpu\":\"$(esc "$chip")\",\"ramGB\":$ram,\"diskGB\":${disk:-0},\"freeGB\":${free:-0},\"fileVault\":$fv,\"firewall\":$fw,\"software\":[${apps}]}"
if [[ -n $OUT ]]; then printf '%s\n' "$json" > "$OUT"; echo "Inventário gravado em $OUT"; else printf '%s\n' "$json"; fi
