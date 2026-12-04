#!/bin/bash
# =============================================================================
# Atalaia Endpoint · Atualizações do macOS (softwareupdate)
# Atalaia Endpoint · macOS updates (softwareupdate)
#
# PT: SEM --apply só lista. Com --apply instala as atualizações recomendadas (ou um rótulo
#     específico com --label). Limitação da Apple: em Apple Silicon a instalação de atualizações
#     do sistema por script pode exigir credencial de usuário; em frota, prefira a política de
#     atualização do MDM (Intune "Update policies for macOS" ou DDM). Não há rollback de
#     atualização do macOS: o caminho é backup/Time Machine antes.
# Uso / Usage:
#   sudo ./atalaia-patch.sh
#   sudo ./atalaia-patch.sh --apply [--restart]
#   sudo ./atalaia-patch.sh --label "macOS Sequoia 15.7.2-24G325" --apply
# Saída / Exit: 0 ok · 1 falha · 4 nada a fazer · 100 reinício pendente
# =============================================================================
set -euo pipefail
APPLY=0; RESTART=0; LABEL=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --apply) APPLY=1; shift ;; --restart) RESTART=1; shift ;;
    --label) LABEL="${2:-}"; shift 2 ;;
    -h|--help) sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
    *) echo "Parâmetro desconhecido: $1" >&2; exit 2 ;;
  esac
done
[[ $EUID -eq 0 ]] || { echo "Execute como root (sudo)." >&2; exit 2; }
echo "Equipamento: $(scutil --get ComputerName 2>/dev/null || hostname) · macOS $(sw_vers -productVersion)"
list="$(softwareupdate --list 2>&1 || true)"; echo "$list"
echo "$list" | grep -q 'Label:' || { echo "Nenhuma atualização pendente."; exit 4; }
if [[ -n $LABEL ]]; then cmd=(softwareupdate --install "$LABEL" --agree-to-license); else cmd=(softwareupdate --install --recommended --agree-to-license); fi
[[ $RESTART -eq 1 ]] && cmd+=(--restart)
echo "Comando: ${cmd[*]}"
[[ $APPLY -eq 1 ]] || { echo "Simulação: nada foi alterado. Use --apply para executar."; exit 0; }
"${cmd[@]}" || { echo "Falha no softwareupdate (veja /var/log/install.log)."; exit 1; }
echo "$list" | grep -qi 'restart' && [[ $RESTART -eq 0 ]] && { echo "Reinício pendente."; exit 100; }
exit 0
