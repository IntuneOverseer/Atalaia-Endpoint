# Laboratório para testar de verdade

🇧🇷 Português · [🇺🇸 English](#english)

Roteiro para rodar o kit de scripts num ambiente real, mas isolado, antes de qualquer uso em empresa. Tudo com software gratuito ou em avaliação.

> Regra de ouro: o laboratório é **isolado**. Nada de credencial, rede ou dado de empresa nele.

## Máquinas (VMs no Hyper-V, VirtualBox ou VMware Workstation)

| VM | Sistema | Papel | Recursos mínimos |
|---|---|---|---|
| `LAB-DC01` | Windows Server 2022/2025 (avaliação de 180 dias) | Controlador de domínio `lab.local`, DNS | 2 vCPU · 4 GB · 60 GB |
| `LAB-WIN01`, `LAB-WIN02` | Windows 11 Enterprise (avaliação) | Estações no domínio | 2 vCPU · 4 GB · 64 GB |
| `LAB-LNX01` | Ubuntu 24.04 LTS | Cliente Linux + controlador Ansible | 2 vCPU · 2 GB · 25 GB |

Rede interna só entre as VMs (com NAT para baixar atualizações). Tire um **snapshot de cada VM** antes de cada teste.

## Ordem de montagem

1. Instalar o `LAB-DC01`, promover a controlador de domínio (`lab.local`) e criar a OU `Atalaia-Teste`.
2. Colocar `LAB-WIN01` e `LAB-WIN02` no domínio e movê-los para a OU de teste.
3. Criar uma conta de serviço sem privilégio de domínio e torná-la administradora local só das máquinas da OU (GPO de *Restricted Groups* ou LAPS).
4. Habilitar o WinRM por GPO apenas na OU de teste.
5. No `LAB-LNX01`, instalar o Ansible e configurar o acesso SSH por chave a ele mesmo.

## Roteiro de testes (o mesmo para cada script)

| Passo | O que fazer | Evidência a guardar |
|---|---|---|
| 1. Simular em uma máquina | Rodar sem `-Apply` / `--apply` | Saída mostrando o estado e o que faria |
| 2. Simular o lote | `Invoke-AtalaiaRemote.ps1` ou Ansible, sem aplicar | Relatório CSV / saída do Ansible |
| 3. Aplicar no piloto | `-Apply` em `LAB-WIN01` | Log + manifesto de rollback gravado |
| 4. Validar | Conferir o estado (versão, KB, configuração) | Código de saída 0 |
| 5. Rollback | Rodar com `-Rollback <manifesto>` | Estado volta ao original |
| 6. Contraprova | Comparar com o estado do passo 1 | Igual ao original |

Antes do passo 1 no Windows, rode o PSScriptAnalyzer nos scripts:

```powershell
Install-Module PSScriptAnalyzer -Scope CurrentUser
Invoke-ScriptAnalyzer -Path .\scripts\windows -Recurse
```

## O que gravar para o portfólio

Um vídeo curto (5 a 8 minutos) com o fluxo completo: pergunta no painel → *Script real* → simulação → aplicação no piloto → rollback. Junte os logs e manifestos numa pasta `evidencias/` (sem nenhum dado de empresa) e atualize a tabela de testes no `scripts/README.md`.

---

<a id="english"></a>

# Lab for real testing

An isolated lab, free or evaluation software only, no company credentials or data.

- **VMs:** `LAB-DC01` (Windows Server evaluation, domain controller `lab.local`), `LAB-WIN01`/`LAB-WIN02` (Windows 11 Enterprise evaluation, domain-joined), `LAB-LNX01` (Ubuntu 24.04, Linux client and Ansible controller). Snapshot every VM before each test.
- **Setup:** promote the DC and create an `Atalaia-Teste` OU, join and move the clients there, use a non-privileged service account that is local admin only on that OU, enable WinRM by GPO on that OU only, set up SSH key access for Ansible.
- **Test each script:** simulate on one machine → simulate the batch → apply on the pilot → validate → roll back with the manifest → confirm the original state is back. Run PSScriptAnalyzer on the Windows scripts first.
- **Portfolio:** record a short video of the full flow and keep logs and manifests (no company data) as evidence.
