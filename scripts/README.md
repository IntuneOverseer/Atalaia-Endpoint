# Atalaia Endpoint · Kit de scripts reais (v0.1.1)

🇧🇷 Português · [🇺🇸 English](#english)

O painel em HTML simula a operação com dados fictícios. Este kit faz o trabalho de verdade: atualiza software de terceiros, aplica patch, corrige configuração insegura e coleta inventário em **Windows, Linux e macOS**, usando só ferramentas gratuitas que a empresa já tem: winget, a API nativa do Windows Update, apt/dnf, Homebrew, Ansible, WinRM/PsExec, Intune ou Jamf.

No painel, toda ação tem o botão **Script real**. Ele entrega o passo a passo, a lista de máquinas-alvo e os scripts certos para cada plataforma.

## Regras de segurança (valem para todos os scripts)

| Regra | Como funciona |
|---|---|
| **Simula por padrão** | Sem `-Apply` (Windows) ou `--apply` / `apply=true` (Linux, macOS e Ansible) nada é alterado. O script mostra o estado atual, o que faria e o comando exato. |
| **Rollback antes de alterar** | Antes de mudar qualquer coisa, grava um manifesto com o estado anterior. Para desfazer, rode o mesmo script com `-Rollback <manifesto>` ou `--rollback <manifesto>`. |
| **Validação depois** | Ao final, confere o estado de novo e devolve um código de saída diferente de zero se não ficou como esperado. |
| **Logs** | Windows: `C:\ProgramData\Atalaia\Logs`. Linux: `/var/log/atalaia`. macOS: `/Library/Logs/Atalaia`. |
| **Sem atalho de política** | Nenhum script usa `-ExecutionPolicy Bypass`. Em ambiente com `AllSigned`, assine os scripts com o certificado da empresa (`Set-AuthenticodeSignature`). |
| **Entrada validada** | IDs de pacote, KBs e checagens passam por validação. Manifestos são lidos como dados e nunca executados. |

## Conteúdo

```
scripts/
├── catalog.json                 IDs de pacote por gerenciador (winget, apt, dnf, brew): edite para a sua empresa
├── windows/
│   ├── Atalaia-Software.ps1     atualizar / instalar / remover via winget (funciona como SYSTEM)
│   ├── Atalaia-Patch.ps1        patch pela API nativa do Windows Update (respeita WSUS/WUfB), por KB ou "segurança"
│   ├── Atalaia-CIS.ps1          firewall, SMBv1, tamanho de senha (corrige) · BitLocker e Windows Update (auditoria)
│   ├── Atalaia-Inventory.ps1    inventário em JSON, somente leitura
│   └── Invoke-AtalaiaRemote.ps1 roda qualquer script acima em lote (WinRM ou PsExec) e gera relatório CSV
├── linux/
│   ├── atalaia-software.sh      apt ou dnf, detectado sozinho
│   ├── atalaia-patch.sh         somente segurança (pocket -security / dnf --security), aviso RHSA ou tudo
│   ├── atalaia-cis.sh           root via SSH e tamanho de senha (corrige) · LUKS, firewall e auto-update (auditoria)
│   └── atalaia-inventory.sh     inventário em JSON, somente leitura
├── macos/
│   ├── atalaia-software.sh      Homebrew casks (roda o brew como o usuário logado)
│   ├── atalaia-patch.sh         softwareupdate
│   └── atalaia-inventory.sh     inventário em JSON + FileVault + firewall
└── ansible/
    ├── inventory.example.ini
    ├── software.yml  patch.yml  cis.yml   chamam os scripts de linux/ (uma única fonte de verdade)
```

## Fluxo recomendado (o mesmo para qualquer ação)

1. **Ensaiar em uma máquina**, sem `-Apply`, e conferir a saída.
2. **Ensaiar o lote inteiro**, ainda sem `-Apply`, para pegar máquina sem conexão, pacote ausente ou erro de permissão antes de alterar.
3. **Executar no grupo piloto** com `-Apply` e validar.
4. **Executar no restante**, em lotes. O Ansible já usa `serial: 25%` e `max_fail_percentage: 10`.
5. Se der problema: **rollback** com o manifesto gravado em cada máquina.

### Exemplos

```powershell
# Windows · uma máquina
.\Atalaia-Software.ps1 -Action Update -Id Google.Chrome              # simula
.\Atalaia-Software.ps1 -Action Update -Id Google.Chrome -Apply       # executa

# Windows · lote
.\Invoke-AtalaiaRemote.ps1 -HostsFile .\alvos.txt -Script .\Atalaia-Software.ps1 -ScriptArgs @{ Action='Update'; Id='Google.Chrome' } -Apply
.\Invoke-AtalaiaRemote.ps1 -HostsFile .\alvos.txt -Script .\Atalaia-Patch.ps1 -ScriptArgs @{ Security=$true; NoReboot=$true } -Method PsExec -Apply
```

```bash
# Linux · uma máquina
sudo ./linux/atalaia-software.sh --action update --pkgs "openssl libssl3t64" --apply
sudo ./linux/atalaia-patch.sh --security --apply

# Linux · lote com Ansible
ansible-playbook -i alvos.ini ansible/software.yml -e "action=update pkgs='openssl libssl3t64'"              # simula
ansible-playbook -i alvos.ini ansible/software.yml -e "action=update pkgs='openssl libssl3t64' apply=true"   # executa
ansible-playbook -i alvos.ini ansible/patch.yml   -e "apply=true lote=10%"
```

## Códigos de saída

| Código | Significado |
|---|---|
| 0 | ok |
| 1 | falha |
| 2 | parâmetro inválido |
| 3 | ferramenta ausente (winget, brew ou gerenciador de pacotes) |
| 4 | nada a fazer |
| 5 | CIS com itens não conformes |
| 100 | reinício pendente (Linux e macOS) |
| 3010 | reinício pendente (Windows) |

## Limitações conhecidas

- **winget** precisa do App Installer. O Windows Server 2022 não traz por padrão; o 2025 traz.
- **API do Windows Update** recusa download em sessão WinRM remota. Para patch, use `-Method PsExec`, tarefa agendada, GPO ou Intune.
- **Rollback de patch no Windows:** atualizações cumulativas combinadas (LCU+SSU) podem não sair com `wusa`. O script avisa e indica o caminho pelo DISM.
- **Rollback no apt** depende de a versão anterior ainda estar no repositório ou em `/var/cache/apt/archives`. O dnf usa `dnf history undo`, que é mais confiável. Em servidor, tire snapshot da VM antes.
- **Homebrew** não faz downgrade de cask. **macOS** não tem rollback de atualização do sistema; em frota, use a política de atualização do MDM.
- O **CIS** corrige só o que é seguro fazer remotamente. Ligar firewall ou criptografar disco remotamente pode derrubar acesso ou perder dados, então esses itens ficam em auditoria, com a correção manual descrita.
- Em máquina de domínio, a **GPO** pode desfazer correção local. Corrija na GPO quando o item voltar a falhar.

## Como foi testado

- **Linux** (Ubuntu 24.04): shellcheck sem alertas, mais teste real de simulação → `--apply` → validação → rollback → contraprova (o estado volta ao original), em software e CIS. Os playbooks passaram no `--syntax-check` e foram executados localmente.
- **macOS e Windows:** análise de código; ainda **não foram executados em máquina real**. Antes do primeiro uso em produção, rode no laboratório:
  ```powershell
  Install-Module PSScriptAnalyzer -Scope CurrentUser
  Invoke-ScriptAnalyzer -Path .\windows -Recurse
  ```
  Depois ensaie em uma VM, sempre sem `-Apply` primeiro.

---

<a id="english"></a>
# 🇺🇸 English

The HTML dashboard simulates with fictitious data; **this kit does the real work** on Windows, Linux and macOS using free tools (winget, native Windows Update API, apt/dnf, Homebrew, Ansible, WinRM/PsExec, Intune/Jamf). Every dashboard action has a **Real script** button that hands you the steps, the target list and the right scripts per platform.

**Safety rules:**
- **Simulate by default:** nothing changes without `-Apply` / `--apply` / `apply=true`.
- **Rollback manifest** is written before any change.
- **Post-change validation** runs automatically.
- **Logs** are kept on every endpoint.
- **No `-ExecutionPolicy Bypass`:** sign the scripts if your policy is `AllSigned`.

**Recommended flow:**
1. Rehearse on one machine.
2. Rehearse the whole batch.
3. Run on the pilot group.
4. Run on the rest in batches.
5. Roll back with the recorded manifest if needed.

**Limitations:**
- winget needs App Installer.
- The Windows Update API refuses remote WinRM sessions; use PsExec, a scheduled task, GPO or Intune.
- `wusa` can't remove combined LCU+SSU packages; use DISM instead.
- apt rollback needs the old version still in the repository or cache; dnf uses `dnf history undo`.
- Homebrew doesn't downgrade casks, and macOS has no OS-update rollback.
- CIS only auto-fixes what is safe to do remotely.
- GPO can revert local fixes.

**Tested:**
- Linux was tested end to end: simulate → apply → validate → rollback → counter-test.
- Windows and macOS scripts were code-reviewed but **not yet run on real machines**. Run PSScriptAnalyzer and rehearse in a VM before production.

Atalaia Endpoint · open source (MIT) · KaLeK
