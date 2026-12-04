#!/usr/bin/env bash
# =============================================================================
# Atalaia Endpoint · Checagens de configuração segura (inspiradas no CIS) no Linux
# Atalaia Endpoint · Secure configuration checks (CIS-inspired) on Linux
#
# PT: Sempre audita. Com --apply corrige somente o que é seguro corrigir remotamente,
#     guardando cópia dos arquivos alterados para rollback.
#     ssh  Login root via SSH bloqueado        (corrige: drop-in sshd_config.d + sshd -t + reload)
#     pwd  Senha com no mínimo 14 caracteres   (corrige: /etc/security/pwquality.conf)
#     enc  Disco com LUKS                      (somente auditoria)
#     upd  Atualização automática              (somente auditoria — em PDV com imagem
#                                               homologada ela pode estar desligada de propósito)
#     fw   Firewall do host ativo (ufw/firewalld) (somente auditoria — ligar firewall remotamente
#                                               pode derrubar a própria sessão SSH)
# Uso / Usage:
#   sudo ./atalaia-cis.sh                       # audita tudo
#   sudo ./atalaia-cis.sh --check ssh,pwd --apply
#   sudo ./atalaia-cis.sh --rollback /var/lib/atalaia/backup/20261204-101500-cis --apply
# Saída / Exit: 0 conforme · 1 falha de execução · 2 parâmetro inválido · 5 há não conformes
# =============================================================================
set -euo pipefail

CHECKS="ssh,pwd,enc,upd,fw"; APPLY=0; ROLLBACK=""
BASE_LOG="/var/log/atalaia"; BASE_BAK="/var/lib/atalaia/backup"; STAMP="$(date +%Y%m%d-%H%M%S)"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --check)    CHECKS="${2:-}"; shift 2 ;;
    --apply)    APPLY=1; shift ;;
    --rollback) ROLLBACK="${2:-}"; shift 2 ;;
    -h|--help)  sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
    *) echo "Parâmetro desconhecido: $1" >&2; exit 2 ;;
  esac
done
MODE=$([[ $APPLY -eq 1 ]] && echo APPLY || echo AUDITORIA)
LOG="$BASE_LOG/cis-$STAMP.log"
log() { local l; l="$(date -Is) [${2:-INFO}] [$MODE] $1"; echo "$l"; if [[ $APPLY -eq 1 ]]; then echo "$l" >> "$LOG"; fi; }
[[ $EUID -eq 0 ]] || { echo "Execute como root (sudo)." >&2; exit 2; }
if [[ $APPLY -eq 1 ]]; then mkdir -p "$BASE_LOG" "$BASE_BAK"; chmod 700 "$BASE_BAK"; fi

SSH_DROPIN=/etc/ssh/sshd_config.d/99-atalaia.conf
PWQ=/etc/security/pwquality.conf
reload_ssh() { sshd -t && { systemctl reload ssh 2>/dev/null || systemctl reload sshd; }; }

# ---------- Rollback: restaura a pasta de cópia ----------
if [[ -n $ROLLBACK ]]; then
  [[ -d $ROLLBACK && -f $ROLLBACK/files.list ]] || { log "Pasta de rollback inválida: $ROLLBACK" ERROR; exit 2; }
  while IFS='|' read -r path existed; do
    if [[ $existed == 1 ]]; then log "Restaurar $path"; [[ $APPLY -eq 1 ]] && cp -a "$ROLLBACK/files${path}" "$path"
    else log "Remover $path (não existia antes)"; [[ $APPLY -eq 1 ]] && rm -f "$path"; fi
  done < "$ROLLBACK/files.list"
  if [[ $APPLY -eq 1 ]] && grep -q "^$SSH_DROPIN|" "$ROLLBACK/files.list"; then reload_ssh && log "sshd recarregado"; fi
  [[ $APPLY -eq 1 ]] || log "Simulação: nada foi alterado." WHATIF
  exit 0
fi

IFS=',' read -r -a CK <<< "$CHECKS"
for c in "${CK[@]}"; do [[ $c =~ ^(ssh|pwd|enc|upd|fw)$ ]] || { echo "Checagem inválida: $c" >&2; exit 2; }; done

fails=0; fixes=()
for c in "${CK[@]}"; do
  case $c in
    ssh)
      if ! command -v sshd >/dev/null 2>&1; then log "ssh  não aplicável (sshd ausente)"; continue; fi
      eff="$(sshd -T 2>/dev/null | awk '/^permitrootlogin/{print $2}')"
      if [[ $eff == no ]]; then log "ssh  conforme · PermitRootLogin no"
      else fails=$((fails+1)); fixes+=(ssh); log "ssh  NÃO CONFORME · PermitRootLogin efetivo: ${eff:-desconhecido}" WARN; fi ;;
    pwd)
      ml="$(awk -F= '/^[[:space:]]*minlen/{gsub(/[[:space:]]/,"",$2); print $2}' "$PWQ" 2>/dev/null | tail -1 || true)"
      if [[ -n $ml && $ml -ge 14 ]]; then log "pwd  conforme · minlen $ml"
      else fails=$((fails+1)); fixes+=(pwd); log "pwd  NÃO CONFORME · minlen ${ml:-padrão (8)}" WARN; fi ;;
    enc)
      if lsblk -o TYPE 2>/dev/null | grep -q crypt; then log "enc  conforme · volume LUKS presente"
      else fails=$((fails+1)); log "enc  NÃO CONFORME · nenhum volume LUKS (correção manual: exige reinstalação/planejamento)" WARN; fi ;;
    upd)
      if systemctl is-enabled unattended-upgrades >/dev/null 2>&1 || systemctl is-enabled dnf-automatic.timer >/dev/null 2>&1; then log "upd  conforme · atualização automática habilitada"
      else fails=$((fails+1)); log "upd  NÃO CONFORME · sem unattended-upgrades/dnf-automatic (verifique se é decisão de imagem homologada)" WARN; fi ;;
    fw)
      if (command -v ufw >/dev/null && ufw status | grep -q 'Status: active') || (command -v firewall-cmd >/dev/null && firewall-cmd --state 2>/dev/null | grep -q running); then log "fw   conforme"
      else fails=$((fails+1)); log "fw   NÃO CONFORME · firewall do host inativo (correção manual: libere SSH antes de ativar)" WARN; fi ;;
  esac
done

if [[ ${#fixes[@]} -eq 0 ]]; then [[ $fails -gt 0 ]] && exit 5; exit 0; fi
if [[ $APPLY -eq 0 ]]; then log "Correções automáticas disponíveis: ${fixes[*]}. Use --apply." WHATIF; exit 5; fi

BK="$BASE_BAK/$STAMP-cis"; mkdir -p "$BK/files"; : > "$BK/files.list"
backup() { # guarda o arquivo (ou registra que não existia)
  if [[ -e $1 ]]; then mkdir -p "$BK/files$(dirname "$1")"; cp -a "$1" "$BK/files$1"; echo "$1|1" >> "$BK/files.list"
  else echo "$1|0" >> "$BK/files.list"; fi
}
log "Pasta de rollback: $BK"
rc=0
for f in "${fixes[@]}"; do
  case $f in
    ssh)
      backup "$SSH_DROPIN"
      printf '# Atalaia Endpoint (CIS): bloqueia login root via SSH\nPermitRootLogin no\n' > "$SSH_DROPIN"
      if reload_ssh; then log "ssh corrigido (drop-in $SSH_DROPIN)"
      else log "sshd -t falhou: revertendo" ERROR; cp -a "$BK/files$SSH_DROPIN" "$SSH_DROPIN" 2>/dev/null || rm -f "$SSH_DROPIN"; rc=1; fi
      [[ "$(sshd -T | awk '/^permitrootlogin/{print $2}')" == no ]] || { log "Ainda não conforme: um arquivo com prioridade maior define PermitRootLogin (sshd -T, Include, Match)." ERROR; rc=1; } ;;
    pwd)
      backup "$PWQ"; touch "$PWQ"
      if grep -qE '^[[:space:]]*minlen' "$PWQ"; then sed -i -E 's/^[[:space:]]*minlen.*/minlen = 14/' "$PWQ"; else echo "minlen = 14" >> "$PWQ"; fi
      log "pwd corrigido (minlen = 14 em $PWQ; vale para as próximas trocas de senha)" ;;
  esac
done
exit $rc
