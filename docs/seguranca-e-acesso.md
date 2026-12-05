# Segurança e acesso · Atalaia Endpoint v0.2.0

🇧🇷 Português · [🇺🇸 English](#english)

Este documento separa duas coisas: **o que a demonstração faz hoje** e **como o acesso deve funcionar num ambiente real**, com login corporativo e MFA.

## Hoje, na demonstração

- **Qualquer senha não vazia entra.** Não há autenticação real, nem MFA, nem servidor.
- Usuários, níveis, preferências e auditoria ficam no `localStorage` do navegador de quem abriu a página.
- A sessão vale só para a aba (`sessionStorage`): visita nova ou aba nova começa no login.
- As permissões são conferidas **no navegador**, no tratamento de cada clique e de cada comando SQL. Isso demonstra o modelo, mas **não protege dados reais**: quem controla o navegador consegue alterar o código.

## Modelo de acesso: dois níveis por usuário

Cada usuário tem um nível em **endpoints** e outro, independente, no **banco de dados**, além da permissão de ver a **auditoria**.

| Endpoints | O que permite |
|---|---|
| Sem acesso | Não vê os módulos de endpoints. |
| Leitura | Vê tudo, não executa nada. |
| Operar (com aprovação) | Cria ações; elas esperam um administrador aprovar. |
| Administrar | Executa, aprova, restaura a demonstração e administra usuários. |

| Banco de dados | O que permite |
|---|---|
| Sem acesso | Não vê o banco. |
| Consulta | Só `SELECT`. O banco roda em modo somente leitura. |
| Dados | `INSERT`, `UPDATE`, `DELETE`. |
| Estrutura | Também `ALTER`, `CREATE`, `DROP`. |

Detalhes por usuário e por botão em [perfis-e-permissoes.md](perfis-e-permissoes.md). Regras do banco em [banco-de-dados.md](banco-de-dados.md).

## Ambiente real: login com SSO e MFA

### Opção recomendada: Microsoft Entra ID (SSO + MFA)

1. **Registro do aplicativo** no Entra ID para o Atalaia, com login por OpenID Connect (fluxo de código de autorização com PKCE).
2. **Grupos de segurança** representam os níveis:

   | Grupo | Nível |
   |---|---|
   | `ATALAIA-EP-Leitura` | Endpoints · Leitura |
   | `ATALAIA-EP-Operar` | Endpoints · Operar |
   | `ATALAIA-EP-Admin` | Endpoints · Administrar |
   | `ATALAIA-DB-Consulta` | Banco · Consulta |
   | `ATALAIA-DB-Dados` | Banco · Dados |
   | `ATALAIA-DB-Estrutura` | Banco · Estrutura |
   | `ATALAIA-Auditoria` | Pode ver a auditoria |

   O token traz os grupos (ou *app roles*) e o servidor do Atalaia decide o acesso a partir deles.
3. **MFA por Acesso Condicional:** uma política que exige autenticação multifator para o aplicativo Atalaia, de preferência com método resistente a phishing (Microsoft Authenticator com correspondência de número, chave FIDO2 ou Windows Hello for Business).
4. **Regras extras sugeridas:** bloquear países fora da operação, exigir dispositivo em conformidade para os níveis Administrar e Estrutura, sessão curta (por exemplo, 8 horas) para administradores.
5. **Revisão de acesso** periódica dos grupos, com o gestor de cada pessoa confirmando se o acesso ainda é necessário.
6. **Conta de emergência** (*break-glass*) fora da política de MFA comum, guardada em cofre e monitorada.

Os eventos de login (sucesso, falha, MFA) vêm dos *Sign-in logs* do Entra ID e podem ser enviados ao SIEM junto com a auditoria do Atalaia.

### Opção sem Entra ID: Active Directory + TOTP local

Para empresas só com AD local:

1. Login por **LDAPS** (porta 636) contra o AD, com uma conta de serviço só de leitura para consultar grupos.
2. Os mesmos grupos `ATALAIA-*` criados no AD.
3. **Segundo fator TOTP** (RFC 6238, códigos de 6 dígitos de aplicativos como Microsoft Authenticator ou Google Authenticator):
   - cadastro com QR code no primeiro login;
   - segredo guardado **cifrado** no servidor;
   - códigos de recuperação de uso único;
   - bloqueio temporário após tentativas erradas seguidas.
4. Toda tentativa de login, com e sem sucesso, vai para a auditoria.

### Regras que valem nas duas opções

- **A decisão de acesso fica no servidor.** A tela só esconde botões por conforto; o servidor recusa o que o nível não permite.
- **Acesso separado por função:** administrar endpoints não dá acesso automático ao banco, e vice-versa. É o mesmo princípio desta demonstração.
- **Mínimo privilégio:** cada pessoa recebe só o nível que a função exige.
- **Auditoria só de inclusão:** registros não podem ser apagados pela aplicação; a remoção segue a política de retenção.
- **Senhas e segredos** nunca em código, arquivo de configuração aberto ou log.

## O que esta versão não faz

- Não tem tela de MFA. O desenho acima é a proposta para a versão conectada.
- Não tem servidor, então nenhuma permissão é imposta fora do navegador.
- Não envia auditoria para fora do navegador.

---

<a id="english"></a>

# Security and access · English

**Today (demo):** any non-empty password works; no real authentication, MFA or server. Users, levels, preferences and the audit log live in the browser's `localStorage`; the session lasts for the tab only. Permissions are checked in the browser, which demonstrates the model but **does not protect real data**.

**Access model:** each user has an **endpoint** level (No access · Read · Operate with approval · Administer) and an independent **database** level (No access · Query · Data · Structure), plus permission to view the audit log.

**Real environment, recommended: Microsoft Entra ID SSO + MFA**

1. App registration with OpenID Connect (authorization code + PKCE).
2. Security groups per level (`ATALAIA-EP-Read/Operate/Admin`, `ATALAIA-DB-Query/Data/Structure`, `ATALAIA-Audit`); the token carries groups or app roles and the server decides access.
3. Conditional Access requiring MFA, preferably phishing-resistant (Authenticator number matching, FIDO2, Windows Hello for Business).
4. Extra rules: block countries outside operations, require compliant devices for Administer and Structure, short sessions for admins.
5. Periodic access reviews, and a monitored break-glass account.

**Without Entra ID: Active Directory + local TOTP:** LDAPS sign-in, the same groups in AD, RFC 6238 TOTP with QR enrollment, encrypted secrets, one-time recovery codes and lockout after repeated failures.

**Always:** enforce on the server, keep endpoint and database access separate, least privilege, append-only audit, no secrets in code or logs.

This version has no MFA screen and no server; the design above is the proposal for the connected version.
