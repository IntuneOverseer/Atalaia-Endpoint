# Perfis e permissões · Atalaia Endpoint v0.1.3

🇧🇷 Português · [🇺🇸 English](#english)

A demonstração tem três perfis fictícios. **Qualquer senha não vazia entra**; não existe autenticação real nesta versão.

A sessão vale só para a aba aberta (`sessionStorage`). Toda visita nova, ou uma aba nova, começa na tela de login; um F5 na mesma aba mantém o usuário logado. O botão **Sair** volta para a tela de login na hora.

| Usuário | Nome (fictício) | Perfil | O que pode |
|---|---|---|---|
| `admin` | Marina Costa | Administrador | Tudo, inclusive aprovar ou rejeitar implantações e executar agendadas na hora. |
| `analista` | Rafael Lima | Analista | Consultar e criar implantações. Cada ação nasce como **Aguardando aprovação**. |
| `auditor` | Sofia Mendes | Auditor | Somente leitura: painéis, perguntas, relatórios e scripts para consulta. |

Também aceita o e-mail fictício completo, por exemplo `admin@atalaia.demo`.

## Ações bloqueadas por perfil

| Ação | Administrador | Analista | Auditor |
|---|:---:|:---:|:---:|
| Ver painéis, endpoints, perguntas, scripts | ✅ | ✅ | ✅ |
| Criar implantação de software ou patch | ✅ | ✅ (vai para aprovação) | ❌ |
| Corrigir vulnerabilidade / checagem CIS | ✅ | ✅ (vai para aprovação) | ❌ |
| Instalar agente em dispositivo descoberto | ✅ | ✅ (vai para aprovação) | ❌ |
| Ignorar dispositivo descoberto | ✅ | ✅ | ❌ |
| Salvar grupo, varredura de rede, exceções | ✅ | ✅ | ❌ |
| Aprovar ou rejeitar implantação | ✅ | ❌ | ❌ |
| Executar agora uma ação agendada | ✅ | ❌ | ❌ |
| Restaurar dados da demonstração | ✅ | ✅ | ❌ |

Botões que o perfil não pode usar aparecem apagados. Se clicados, o sistema avisa "Seu perfil não permite esta ação". O bloqueio é conferido no próprio tratamento do clique, não só no visual.

## Fluxo de aprovação

1. O analista cria a ação. Ela entra na fila como **Aguardando aprovação**, com o nome de quem criou.
2. O administrador abre **Ações**, confere e escolhe **Aprovar** ou **Rejeitar**.
3. Aprovada, a ação roda na hora ou espera a janela de manutenção escolhida. Rejeitada, fica registrada como **Rejeitada** e não altera nada.

## Onde mudar

No código-fonte, o bloco `LOGIN E PERFIS` define `ROLES` (usuários) e `ROLE_BLOCK` (ações bloqueadas por perfil).

> Numa versão conectada, o login viria do Entra ID ou do AD e os perfis de grupos de segurança. Uma regra no navegador não substitui a autorização no servidor.

---

<a id="english"></a>

# Profiles and permissions · English

Three fictitious profiles; **any non-empty password works**, there is no real authentication in this version.

- `admin` · Marina Costa · **Administrator:** everything, including approving or rejecting deployments and running scheduled ones immediately.
- `analista` · Rafael Lima · **Analyst:** queries and creates deployments, each starting as **Awaiting approval**.
- `auditor` · Sofia Mendes · **Auditor:** read-only.

Blocked buttons are dimmed and the click handler itself refuses them ("Your profile does not allow this action"). Edit `ROLES` and `ROLE_BLOCK` in the `LOGIN E PERFIS` block to change them. In a connected version, sign-in would come from Entra ID or AD and roles from security groups, enforced on the server.
