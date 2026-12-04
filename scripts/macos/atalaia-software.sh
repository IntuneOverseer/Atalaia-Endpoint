#!/bin/bash
# =============================================================================
# Atalaia Endpoint · Software no macOS (Homebrew casks)
# Atalaia Endpoint · Software on macOS (Homebrew casks)
#
# PT: SEM --apply só SIMULA. O Homebrew não roda como root: quando o script é executado como
#     root (Intune, Jamf, ssh com sudo) ele executa o brew como o usuário logado no console.
#     Requisito: Homebrew instalado (/opt/homebrew no Apple Silicon, /usr/local no Intel).
# EN: WITHOUT --apply it only SIMULATES. Runs brew as the console user when invoked as root.
#
# Uso / Usage:
#   sudo ./atalaia-software.sh --action update --cask google-chrome
#   sudo ./atalaia-software.sh --action update --cask google-chrome --apply
#
# Rollback (limitação honesta): o Homebrew não guarda versões antigas de casks. O manifesto
#   registra a versão anterior; "install" é revertido com remoção e "remove" com reinstalação
#   da versão atual. Para voltar versão use o instalador do fabricante ou um snapshot/Time Machine.
# Saída / Exit: 0 ok · 1 falha · 2 parâmetro inválido · 3 brew ausente · 4 nada a fazer
# =============================================================================
set -euo pipefail
ACTION=""; CASK=""; APPLY=0; ROLLBACK=""
BASE_LOG="/Library/Logs/Atalaia"; BASE_BAK="/Library/Application Support/Atalaia/Backup"; STAMP="$(date +%Y%m%d-%H%M%S)"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --action)   ACTION="${2:-}"; shift 2 ;;
    --cask)     CASK="${2:-}"; shift 2 ;;
    --apply)    APPLY=1; shift ;;
    --rollback) ROLLBACK="${2:-}"; shift 2 ;;
    -h|--help)  sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
    *) echo "Parâmetro desconhecido: $1" >&2; exit 2 ;;
  esac
done
MODE=$([[ $APPLY -eq 1 ]] && echo APPLY || echo SIMULACAO)
LOG="$BASE_LOG/software-$STAMP.log"
log() { local l; l="$(date -u +%Y-%m-%dT%H:%M:%SZ) [${2:-INFO}] [$MODE] $1"; echo "$l"; if [[ $APPLY -eq 1 ]]; then echo "$l" >> "$LOG"; fi; }

BREW=""; for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do [[ -x $b ]] && BREW=$b && break; done
[[ -n $BREW ]] || { echo "Homebrew não encontrado." >&2; exit 3; }
CONSOLE_USER="$(stat -f%Su /dev/console 2>/dev/null || id -un)"
brew_run() {
  if [[ $EUID -eq 0 ]]; then
    [[ $CONSOLE_USER != root && $CONSOLE_USER != loginwindow ]] || { log "Nenhum usuário logado no console para executar o brew." ERROR; return 1; }
    sudo -u "$CONSOLE_USER" -H "$BREW" "$@"
  else "$BREW" "$@"; fi
}
cask_version() { brew_run list --cask --versions "$1" 2>/dev/null | awk '{print $NF}' || true; }
if [[ $APPLY -eq 1 ]]; then mkdir -p "$BASE_LOG" "$BASE_BAK"; fi
log "Equipamento: $(scutil --get ComputerName 2>/dev/null || hostname) · macOS $(sw_vers -productVersion) · brew como: $CONSOLE_USER"

if [[ -n $ROLLBACK ]]; then
  [[ -f $ROLLBACK ]] || { log "Manifesto não encontrado." ERROR; exit 2; }
  a=$(grep -m1 '^action=' "$ROLLBACK" | cut -d= -f2-); c=$(grep -m1 '^cask=' "$ROLLBACK" | cut -d= -f2-); b=$(grep -m1 '^before=' "$ROLLBACK" | cut -d= -f2-)
  case $a in
    install) cmd=(uninstall --cask "$c") ;;
    remove)  cmd=(install --cask "$c") ;;
    update)  log "Homebrew não faz downgrade de cask. Versão anterior registrada: $b. Reinstale pelo instalador do fabricante." WARN; exit 1 ;;
  esac
  log "Comando: brew ${cmd[*]}"
  [[ $APPLY -eq 1 ]] && brew_run "${cmd[@]}" || log "Simulação: nada foi alterado." WHATIF
  exit 0
fi

[[ $ACTION =~ ^(update|install|remove)$ ]] || { echo "--action deve ser update, install ou remove." >&2; exit 2; }
[[ $CASK =~ ^[a-z0-9][a-z0-9@._+-]*$ ]] || { echo "--cask inválido." >&2; exit 2; }
before="$(cask_version "$CASK")"; log "Cask: $CASK · instalado: ${before:-não}"
case $ACTION in
  update)  [[ -n $before ]] || { log "Não instalado; nada a atualizar." WARN; exit 4; }; cmd=(upgrade --cask "$CASK") ;;
  install) [[ -z $before ]] || { log "Já instalado; nada a fazer." WARN; exit 4; }; cmd=(install --cask "$CASK") ;;
  remove)  [[ -n $before ]] || { log "Não instalado; nada a remover." WARN; exit 4; }; cmd=(uninstall --cask "$CASK") ;;
esac
log "Comando: brew ${cmd[*]}"
if [[ $APPLY -eq 0 ]]; then
  [[ $ACTION == update ]] && { brew_run outdated --cask --greedy "$CASK" || true; }
  log "Simulação: nada foi alterado. Use --apply para executar." WHATIF; exit 0
fi
MAN="$BASE_BAK/$STAMP-$CASK.manifest"
printf 'tool=atalaia-software-mac\nhost=%s\naction=%s\ncask=%s\nbefore=%s\n' "$(hostname)" "$ACTION" "$CASK" "$before" > "$MAN"
log "Manifesto de rollback: $MAN"
brew_run "${cmd[@]}" || { log "Falha no brew." ERROR; exit 1; }
after="$(cask_version "$CASK")"; log "Validação: antes ${before:-não} · agora ${after:-não}"
if [[ $ACTION == remove && -n $after ]] || [[ $ACTION != remove && -z $after ]]; then exit 1; fi
exit 0
