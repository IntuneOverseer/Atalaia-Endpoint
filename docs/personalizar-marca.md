# Personalizar a marca · Rebranding

## Português

Você pode usar o Atalaia Endpoint com o nome e o logo da sua empresa.

**O que pode mudar**

| O quê | Onde |
|---|---|
| Nome completo e nome curto | `src/part3.js`, objeto `APP` (`name` e `short`) |
| Logo | símbolo SVG no início de `src/part1.html` |
| Cores padrão | variáveis CSS em `src/part1.html` e temas em `src/part2c.html` |
| Textos das telas | dicionário `I18N` (`src/part3.js` e arquivos `part9*.js`) |

Depois de alterar, gere o arquivo de novo: `cd src` e `python build.py <versão>`.

**O que deve ficar**

1. O arquivo `LICENSE` com o aviso de copyright de William Da Silva Santos (KaLeK). A licença MIT exige isso em toda cópia.
2. Condição do autor: a **tela de login** continua mostrando quem desenvolveu o sistema: "Desenvolvido por William Da Silva Santos (KaLeK)". O texto vem de `APP.author` em `src/part3.js`; o nome da empresa e o logo podem ficar em destaque, mas esse crédito não pode ser removido.

## English

You may run Atalaia Endpoint with your company's name and logo.

**What you can change:** full and short name (`APP.name`, `APP.short` in `src/part3.js`), the SVG logo at the top of `src/part1.html`, default colors and themes (`src/part1.html`, `src/part2c.html`) and screen texts (`I18N`). Rebuild with `python build.py <version>` from `src/`.

**What must stay**

1. The `LICENSE` file with the copyright notice of William Da Silva Santos (KaLeK), required by the MIT license in every copy.
2. Author's condition: the **sign-in screen** keeps showing who built the system: "Built by William Da Silva Santos (KaLeK)". The text comes from `APP.author` in `src/part3.js`; your company name and logo may be featured, but this credit must not be removed.
