#!/usr/bin/env bash
# =============================================================================
# Atalaia Endpoint · kit de scripts reais · Software no Linux (apt / dnf)
# Atalaia Endpoint · real script kit · Software on Linux (apt / dnf)
#
# PT: Atualiza, instala ou remove pacotes. SEM --apply só SIMULA (apt-get -s / dnf --assumeno):
#     mostra versão instalada, o que faria e o comando exato. Com --apply grava antes um
#     manifesto de rollback em /var/lib/atalaia/backup e log em /var/log/atalaia.
# EN: Updates, installs or removes packages. WITHOUT --apply it only SIMULATES.
#
# Uso / Usage:
#   sudo ./atalaia-software.sh --action update  --pkgs "openssl libssl3t64"          # simula
#   sudo ./atalaia-software.sh --action update  --pkgs "openssl libssl3t64" --apply  # executa
#   sudo ./atalaia-software.sh --rollback /var/lib/atalaia/backup/20261204-101500-software.manifest --apply
#
# Rollback: apt reinstala a versão anterior registrada (precisa existir no repositório ou em
#   /var/cache/apt/archives); dnf usa "dnf history undo" da transação registrada.
# Saída / Exit: 0 ok · 1 falha · 2 parâmetro inválido · 3 gerenciador não suportado · 4 nada a fazer
# Projeto: Atalaia Endpoint (open source, MIT) · KaLeK
# =============================================================================
set -euo pipefail

ACTION=""; PKGS=""; APPLY=0; ROLLBACK=""
BASE_LOG="/var/log/atalaia"; BASE_BAK="/var/lib/atalaia/backup"
STAMP="$(date +%Y%m%d-%H%M%S)"

usage() { sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }
while [[ $# -gt 0 ]]; do
  case "$1" in
    --action)   ACTION="${2:-}"; shift 2 ;;
    --pkgs)     PKGS="${2:-}"; shift 2 ;;
    --apply)    APPLY=1; shift ;;
    --rollback) ROLLBACK="${2:-}"; shift 2 ;;
    -h|--help)  usage ;;
    *) echo "Parâmetro desconhecido: $1" >&2; usage ;;
  esac
done

MODE=$([[ $APPLY -eq 1 ]] && echo APPLY || echo SIMULACAO)
LOG="$BASE_LOG/software-$STAMP.log"
log() {
  local line; line="$(date -Is) [${2:-INFO}] [$MODE] $1"
  echo "$line"
  if [[ $APPLY -eq 1 ]]; then echo "$line" >> "$LOG"; fi
}

[[ $EUID -eq 0 ]] || { echo "Execute como root (sudo)." >&2; exit 2; }
if command -v apt-get >/dev/null 2>&1; then PM=apt
elif command -v dnf >/dev/null 2>&1; then PM=dnf
else echo "Gerenciador de pacotes não suportado (apt ou dnf)." >&2; exit 3; fi
if [[ $APPLY -eq 1 ]]; then mkdir -p "$BASE_LOG" "$BASE_BAK"; chmod 700 "$BASE_BAK"; fi
log "Equipamento: $(hostname) · Usuário: $(id -un) · Gerenciador: $PM"

installed_version() { # $1 = pacote → versão ou vazio
  if [[ $PM == apt ]]; then dpkg-query -W -f='${Status} ${Version}\n' "$1" 2>/dev/null | awk '/install ok installed/{print $4}' || true
  else rpm -q --qf '%{VERSION}-%{RELEASE}\n' "$1" 2>/dev/null | grep -v 'not installed' || true; fi
}

# ---------- Rollback ----------
if [[ -n $ROLLBACK ]]; then
  [[ -f $ROLLBACK ]] || { log "Manifesto não encontrado: $ROLLBACK" ERROR; exit 2; }
  # Formato: linhas chave=valor (sem execução de código; lido linha a linha).
  R_ACTION=$(grep -m1 '^action=' "$ROLLBACK" | cut -d= -f2-)
  R_PM=$(grep -m1 '^pm=' "$ROLLBACK" | cut -d= -f2-)
  R_TX=$(grep -m1 '^dnf_tx=' "$ROLLBACK" | cut -d= -f2- || true)
  [[ $R_PM == "$PM" ]] || { log "Manifesto é de $R_PM e este equipamento usa $PM." ERROR; exit 2; }
  log "Rollback de '$R_ACTION'"
  if [[ $PM == dnf ]]; then
    [[ -n $R_TX ]] || { log "Transação dnf não registrada no manifesto." ERROR; exit 1; }
    log "Comando: dnf history undo -y $R_TX"
    if [[ $APPLY -eq 1 ]]; then dnf history undo -y "$R_TX"; else dnf history info "$R_TX" | head -20; fi
  else
    args=()
    while IFS='=' read -r k v; do
      [[ $k == before.* ]] || continue
      p="${k#before.}"
      if [[ -z $v ]]; then
        [[ $R_ACTION == install ]] && args+=("$p-")      # instalado pela ação → remover
      else args+=("$p=$v"); fi                           # volta à versão anterior
    done < "$ROLLBACK"
    [[ ${#args[@]} -gt 0 ]] || { log "Nada a reverter." WARN; exit 4; }
    log "Comando: apt-get install -y --allow-downgrades ${args[*]}"
    if [[ $APPLY -eq 1 ]]; then
      DEBIAN_FRONTEND=noninteractive apt-get install -y --allow-downgrades "${args[@]}" || { log "Rollback falhou: a versão anterior pode não estar mais disponível no repositório/cache." ERROR; exit 1; }
    else apt-get -s install --allow-downgrades "${args[@]}" | tail -5; fi
  fi
  [[ $APPLY -eq 1 ]] || log "Simulação: nada foi alterado. Use --apply para executar." WHATIF
  exit 0
fi

# ---------- Validação de entrada ----------
[[ $ACTION =~ ^(update|install|remove)$ ]] || { echo "--action deve ser update, install ou remove." >&2; exit 2; }
[[ -n $PKGS && $PKGS =~ ^[a-z0-9][a-z0-9.+:@\ _-]*$ ]] || { echo "--pkgs inválido (nomes de pacote separados por espaço)." >&2; exit 2; }
read -r -a PKG_ARR <<< "$PKGS"

declare -A BEFORE; todo=()
for p in "${PKG_ARR[@]}"; do
  v="$(installed_version "$p")"; BEFORE[$p]="$v"
  log "Pacote: $p · instalado: ${v:-não}"
  case $ACTION in
    update)  [[ -n $v ]] && todo+=("$p") ;;
    install) [[ -z $v ]] && todo+=("$p") ;;
    remove)  [[ -n $v ]] && todo+=("$p") ;;
  esac
done
[[ ${#todo[@]} -gt 0 ]] || { log "Nada a fazer para a ação '$ACTION'." WARN; exit 4; }

if [[ $PM == apt ]]; then
  case $ACTION in
    update)  cmd=(apt-get install -y --only-upgrade "${todo[@]}") ;;
    install) cmd=(apt-get install -y "${todo[@]}") ;;
    remove)  cmd=(apt-get remove -y "${todo[@]}") ;;
  esac
else
  case $ACTION in
    update)  cmd=(dnf upgrade -y "${todo[@]}") ;;
    install) cmd=(dnf install -y "${todo[@]}") ;;
    remove)  cmd=(dnf remove -y "${todo[@]}") ;;
  esac
fi
log "Comando: ${cmd[*]}"

if [[ $APPLY -eq 0 ]]; then
  if [[ $PM == apt ]]; then apt-get -s "${cmd[@]:1}" 2>/dev/null | grep -E '^(Inst|Remv|Conf)' || log "apt não prevê alteração (já na última versão do repositório?)." WARN
  else "${cmd[0]}" "${cmd[1]}" --assumeno "${todo[@]}" || true; fi
  log "Simulação: nada foi alterado. Use --apply para executar." WHATIF
  exit 0
fi

# ---------- Manifesto (chave=valor, nunca executado) ----------
MAN="$BASE_BAK/$STAMP-software.manifest"
{ echo "tool=atalaia-software"; echo "host=$(hostname)"; echo "pm=$PM"; echo "action=$ACTION"; echo "time=$(date -Is)"
  for p in "${todo[@]}"; do echo "before.$p=${BEFORE[$p]}"; done; } > "$MAN"
chmod 600 "$MAN"; log "Manifesto de rollback: $MAN"

[[ $PM == apt ]] && apt-get update -qq
if ! DEBIAN_FRONTEND=noninteractive "${cmd[@]}"; then log "Falha na execução do gerenciador de pacotes." ERROR; exit 1; fi
if [[ $PM == dnf ]]; then
  tx="$(dnf history list 2>/dev/null | awk 'NR>2 && $1 ~ /^[0-9]+$/ {print $1; exit}')"
  echo "dnf_tx=$tx" >> "$MAN"; log "Transação dnf registrada: $tx"
fi

# ---------- Validação ----------
rc=0
for p in "${todo[@]}"; do
  v="$(installed_version "$p")"; log "Validação: $p · antes ${BEFORE[$p]:-não} · agora ${v:-não}"
  if [[ $ACTION == remove && -n $v ]] || [[ $ACTION != remove && -z $v ]]; then rc=1; log "$p não ficou no estado esperado." ERROR; fi
done
[[ -f /var/run/reboot-required ]] && log "Reinício pendente (/var/run/reboot-required)." WARN
exit $rc
