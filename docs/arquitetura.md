# Arquitetura · Atalaia Endpoint v0.1.2

🇧🇷 Português · [🇺🇸 English](#english)

## Hoje: simulador + kit de scripts

```
┌────────────────────────── Navegador ──────────────────────────┐
│  index.html (um único arquivo)                                 │
│   ├─ Login e perfis (Administrador / Analista / Auditor)       │
│   ├─ Módulos: Painel, Perguntar, Endpoints, Descoberta,        │
│   │           Software e Deploy, Patch, Vulnerabilidades       │
│   ├─ Motor de ações simulado (fila, aprovação, progresso)      │
│   ├─ Estado salvo no localStorage do navegador                 │
│   └─ Kit de scripts embutido → botão "Script real"             │
└────────────────────────────────────────────────────────────────┘
                 │  o operador baixa ou copia os scripts
                 ▼
┌──────────────── Ambiente real (feito pelo operador) ───────────┐
│  Windows : PowerShell + winget + API do Windows Update         │
│            distribuído por WinRM ou PsExec, Intune ou GPO      │
│  Linux   : bash + apt/dnf, distribuído por Ansible ou SSH      │
│  macOS   : bash + Homebrew/softwareupdate, via Intune ou Jamf  │
│  Todos   : simulam por padrão · manifesto de rollback · log    │
└────────────────────────────────────────────────────────────────┘
```

- O painel **não** fala com máquinas reais. Os 200 endpoints, CVEs e patches são gerados no navegador e marcados como fictícios (IDs como `KB-SIM-...`).
- Os dados ficam só no navegador de quem abriu a página. Nada é enviado para servidor nenhum.
- O kit de scripts é a parte que trabalha de verdade. O build embute os mesmos arquivos de `scripts/` dentro do HTML, então o que o botão *Script real* entrega é idêntico ao que está no repositório.

## Como o arquivo é montado

O `index.html` é gerado a partir de partes menores (HTML, CSS e JavaScript puro, sem framework e sem dependência externa além das fontes). O script de build também lê `scripts/` e `scripts/catalog.json` e embute tudo como texto. Resultado: um arquivo que abre offline em qualquer navegador moderno.

Para gerar de novo depois de editar `src/` ou `scripts/`:

```bash
cd src
python3 build.py   # recria ../index.html
```

## Próximo passo: versão conectada (planejada)

Para gerenciar máquinas de verdade pelo painel faltam três peças. Estão no [roadmap](roadmap.md):

1. **Servidor central** (API + banco) com o estado real do parque, autenticação corporativa (Entra ID / AD) e trilha de auditoria.
2. **Agente leve** em cada máquina, que reporta inventário e executa os scripts do kit quando uma ação é aprovada.
3. **Integrações**: AD/Entra ID para grupos e usuários, WSUS/Windows Update for Business, Ansible e Intune/Jamf.

Até lá, o caminho real é usar o kit com as ferramentas de distribuição que a empresa já tem.

---

<a id="english"></a>

# Architecture · English

**Today:** a single-file HTML simulator (sign-in and profiles, the seven modules, a simulated action engine with approvals, state stored in the browser's localStorage) plus the real script kit, which the build embeds into the HTML so the *Real script* button delivers exactly the files in `scripts/`.

- The dashboard does **not** talk to real machines. Its 200 endpoints, CVEs and patches are generated in the browser and marked as fictitious.
- Nothing is sent to any server.
- The script kit does the real work, distributed with tools the company already has: WinRM/PsExec, Intune, GPO, Ansible, SSH or Jamf.

**Next (planned, see the [roadmap](roadmap.md)):** a central server (API, database, corporate sign-in, audit trail), a lightweight agent on each machine that reports inventory and runs approved kit scripts, and integrations with AD/Entra ID, WSUS/WUfB, Ansible and Intune/Jamf.
