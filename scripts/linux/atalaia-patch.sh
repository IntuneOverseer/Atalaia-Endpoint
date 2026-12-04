#!/usr/bin/env bash
# =============================================================================
# Atalaia Endpoint · Patch de segurança do SO no Linux (Ubuntu/Debian e RHEL/derivados)
# Atalaia Endpoint · OS security patching on Linux
#
# PT: SEM --apply só lista o que seria atualizado.
#     --security            apenas atualizações de segurança
#                           (Ubuntu: pacotes vindos do pocket *-security · RHEL: dnf --security)
#     --advisory RHSA-...   somente um aviso específico (RHEL/dnf)
#     --all                 todas as atualizações disponíveis
#     --reboot              reinicia ao final se o sistema pedir (padrão: só avisa)
# EN: WITHOUT --apply it only lists. Records a rollback manifest before changing anything.
#
# Uso / Usage:
#   sudo ./atalaia-patch.sh --security
#   sudo ./atalaia-patch.sh --security --apply
#   sudo ./atalaia-patch.sh --rollback /var/lib/atalaia/backup/20261204-101500-patch.manifest --apply
#
# Rollback: dnf → "dnf history undo"; apt → reinstala versões anteriores registradas (precisam
#   existir no repositório ou cache). Kernel novo não é removido: escolha o anterior no GRUB.
#   Recomendado em servidor: snapshot da VM antes do --apply.
# Saída / Exit: 0 ok · 1 falha · 2 parâmetro inválido · 3 não suportado · 4 nada a fazer · 100 reinício pendente
# =============================================================================
set -euo pipefail

SCOPE="security"; ADVISORY=""; APPLY=0; REBOOT=0; ROLLBACK=""
BASE_LOG="/var/log/atalaia"; BASE_BAK="/var/lib/atalaia/backup"; STAMP="$(date +%Y%m%d-%H%M%S)"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --security) SCOPE=security; shift ;;
    --all)      SCOPE=all; shift ;;
    --advisory) SCOPE=advisory; ADVISORY="${2:-}"; shift 2 ;;
    --apply)    APPLY=1; shift ;;
    --reboot)   REBOOT=1; shift ;;
    --rollback) ROLLBACK="${2:-}"; shift 2 ;;
    -h|--help)  sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
    *) echo "Parâmetro desconhecido: $1" >&2; exit 2 ;;
  esac
done

MODE=$([[ $APPLY -eq 1 ]] && echo APPLY || echo SIMULACAO)
LOG="$BASE_LOG/patch-$STAMP.log"
log() { local l; l="$(date -Is) [${2:-INFO}] [$MODE] $1"; echo "$l"; if [[ $APPLY -eq 1 ]]; then echo "$l" >> "$LOG"; fi; }

[[ $EUID -eq 0 ]] || { echo "Execute como root (sudo)." >&2; exit 2; }
if command -v apt-get >/dev/null 2>&1; then PM=apt
elif command -v dnf >/dev/null 2>&1; then PM=dnf
else echo "Gerenciador não suportado." >&2; exit 3; fi
if [[ $APPLY -eq 1 ]]; then mkdir -p "$BASE_LOG" "$BASE_BAK"; chmod 700 "$BASE_BAK"; fi
log "Equipamento: $(hostname) · $(. /etc/os-release && echo "$PRETTY_NAME") · Gerenciador: $PM · Escopo: $SCOPE"

reboot_needed() {
  if [[ $PM == apt ]]; then [[ -f /var/run/reboot-required ]]
  else command -v needs-restarting >/dev/null 2>&1 && ! needs-restarting -r >/dev/null 2>&1; fi
}

# ---------- Rollback ----------
if [[ -n $ROLLBACK ]]; then
  [[ -f $ROLLBACK ]] || { log "Manifesto não encontrado: $ROLLBACK" ERROR; exit 2; }
  if [[ $PM == dnf ]]; then
    tx=$(grep -m1 '^dnf_tx=' "$ROLLBACK" | cut -d= -f2-)
    log "Comando: dnf history undo -y $tx"
    if [[ $APPLY -eq 1 ]]; then dnf history undo -y "$tx"; else dnf history info "$tx" | head -25; fi
  else
    args=(); while IFS='=' read -r k v; do [[ $k == before.* && -n $v ]] && args+=("${k#before.}=$v"); done < "$ROLLBACK"
    [[ ${#args[@]} -gt 0 ]] || { log "Nada a reverter." WARN; exit 4; }
    log "Comando: apt-get install -y --allow-downgrades ${args[*]}"
    if [[ $APPLY -eq 1 ]]; then DEBIAN_FRONTEND=noninteractive apt-get install -y --allow-downgrades "${args[@]}"
    else apt-get -s install --allow-downgrades "${args[@]}" | grep -E '^(Inst|Conf)' | head -20 || true; fi
  fi
  [[ $APPLY -eq 1 ]] || log "Simulação: nada foi alterado." WHATIF
  exit 0
fi

# ---------- Seleção ----------
if [[ $PM == apt ]]; then
  [[ $SCOPE != advisory ]] || { log "--advisory é só para dnf; no Ubuntu use --security." ERROR; exit 2; }
  [[ $APPLY -eq 1 ]] && apt-get update -qq
  if [[ $SCOPE == all ]]; then
    mapfile -t PK < <(apt list --upgradable 2>/dev/null | awk -F/ 'NR>1{print $1}')
  else
    mapfile -t PK < <(apt list --upgradable 2>/dev/null | awk -F'[/ ]' 'NR>1 && $2 ~ /-security/ {print $1}')
  fi
  [[ ${#PK[@]} -gt 0 ]] || { log "Nenhuma atualização no escopo '$SCOPE'. (Sem --apply as listas do apt não são renovadas.)" WARN; exit 4; }
  log "Pacotes (${#PK[@]}): ${PK[*]}"
  cmd=(apt-get install -y --only-upgrade "${PK[@]}")
else
  case $SCOPE in
    security) sel=(--security) ;;
    all)      sel=() ;;
    advisory) [[ $ADVISORY =~ ^[A-Z]+-[0-9]{4}:[0-9]+$|^[A-Z]+-SIM-[0-9-]+$ ]] || { log "Aviso inválido: $ADVISORY (ex.: RHSA-2026:8811)" ERROR; exit 2; }
              sel=(--advisory="$ADVISORY") ;;
  esac
  log "Atualizações no escopo:"; dnf updateinfo list "${sel[@]}" 2>/dev/null | sed 's/^/    /' | head -50 || true
  cmd=(dnf upgrade -y "${sel[@]}")
fi
log "Comando: ${cmd[*]}"

if [[ $APPLY -eq 0 ]]; then
  if [[ $PM == apt ]]; then apt-get -s install --only-upgrade "${PK[@]}" | grep -E '^Inst' | head -40 || true
  else dnf upgrade --assumeno "${sel[@]}" || true; fi
  log "Simulação: nada foi alterado. Use --apply para executar." WHATIF; exit 0
fi

MAN="$BASE_BAK/$STAMP-patch.manifest"
{ echo "tool=atalaia-patch"; echo "host=$(hostname)"; echo "pm=$PM"; echo "scope=$SCOPE"; echo "time=$(date -Is)"
  if [[ $PM == apt ]]; then for p in "${PK[@]}"; do echo "before.$p=$(dpkg-query -W -f='${Version}' "$p" 2>/dev/null || true)"; done; fi; } > "$MAN"
chmod 600 "$MAN"; log "Manifesto de rollback: $MAN"

if ! DEBIAN_FRONTEND=noninteractive "${cmd[@]}"; then log "Falha na atualização." ERROR; exit 1; fi
if [[ $PM == dnf ]]; then tx="$(dnf history list 2>/dev/null | awk 'NR>2 && $1 ~ /^[0-9]+$/ {print $1; exit}')"; echo "dnf_tx=$tx" >> "$MAN"; log "Transação dnf: $tx"; fi
log "Atualização concluída."

if reboot_needed; then
  if [[ $REBOOT -eq 1 ]]; then log "Reinício necessário: reiniciando em 5 minutos." WARN; shutdown -r +5 "Atalaia Endpoint: reinicio para concluir atualizacoes de seguranca"
  else log "Reinício pendente (use --reboot ou agende a janela)." WARN; fi
  exit 100
fi
exit 0
