# siteVendas · guia para o Claude (e para quem desenvolve)

Comparador de preços de mercado. Mostra **sempre o menor preço** de cada produto entre Pão de Açúcar, Carrefour,
Giga, Tenda Atacado, Atacadão (+ Amazon e Mercado Livre como fonte de preço). O cliente **nunca vê a loja**.
Cada loja entrega, cobra frete e emite a própria NF. O sistema só compara (e, em fases futuras, encaminha a compra).

Responda ao CaDu em português, em linguagem simples. Ele é QA e está construindo isto com o pai e a irmã.

## Regras do negócio (não quebrar)
1. O cliente nunca vê de qual loja veio o preço, nem link da loja (`paraCliente()` garante; há teste).
2. Só entra no catálogo produto que exista em **pelo menos 1 dos 5 mercados**. Item só da Amazon/ML fica de fora.
3. Por padrão compara o **preço normal** (o que qualquer cliente paga). Preço condicional (app, cartão, atacado) só com decisão registrada em issue.
4. Kits e combos não entram na comparação. Sem estoque = ignorado. Preço 0, negativo ou inválido = ignorado.
   Na dúvida, o produto fica **fora** (nome com palavra que o sistema não conhece, como sabor novo, vai para revisão): comparar produtos diferentes é pior do que perder um produto.
5. Preços mudam por CEP/loja: toda coleta guarda CEP e data.

## Regra permanente: repositório local e GitHub sempre em dia
O CaDu trabalha numa cópia local (`C:\Users\debor\Documents\automacao\siteVendas`). Após **cada entrega**:
- commits e push no GitHub atualizados (nada de trabalho só no ambiente do Claude);
- a pasta local sincronizada (`git pull` no branch certo) ou, se o Claude não alcançar o GitHub pelo computador, os arquivos copiados para a pasta local;
- dizer ao CaDu, em uma frase, o que mudou e o que ele precisa rodar (`LEIAME-LOCAL.md`).

## Fluxo de desenvolvimento (backlog → produção)
`Issue (backlog)` → branch `feature/NN-nome` a partir de **develop** → código + cenário BDD → PR para **develop**
(CI roda) → merge → teste em ambiente de **preview/homologação** → PR `develop → main` → **produção** → teste de fumaça
em produção (`BASE_URL=<url> npm run bdd:api`).
- `main` = produção. `develop` = integração. Nunca commitar direto nelas.
- Toda mudança nasce de uma issue (template "História"). PR usa `Closes #NN`; ao fechar, o backlog se atualiza sozinho.
- Labels: `historia`, `bug`, `epico:*`, `prioridade:alta|media|baixa`, `fase:1|2|3`.
- Detalhes: skill `fluxo-desenvolvimento`.

## Testes (obrigatório em todo PR)
- `npm test` → unitários (regras do comparador, `test/`).
- `npm run bdd` → BDD em português (Gherkin) com Playwright + playwright-bdd: projetos `api`, `web`, `mobile` (celular simulado).
- Ver rodando no seu computador: `npm run bdd:ver` (interface do Playwright, com play) ou `npm run bdd:headed` (navegador visível).
- Escrever o `.feature` **antes** do código. Skill `escrever-teste-bdd`.
- App nativo (Appium) só quando existir app: ver issue no backlog.

## Estrutura
- `src/normalizar.js` nome do produto → chave comum · `src/comparar.js` agrupa e escolhe o menor preço
- `src/lojas.js` lojas · `src/api.js` e `api/produtos.js` API · `src/servidor.js` servidor local · `public/` página
- `features/{api,web,mobile}/*.feature` + `features/steps/*.js` · `data/` amostra · `docs/` arquitetura e decisões

## Convenções
- Node 20+ / ESM. Sem dependência nova sem motivo (anote em `docs/decisoes.md`).
- Código e testes em português nos textos de negócio; identificadores técnicos como já estão.
- Coleta de preços: só páginas públicas, sem login, sem burlar anti-robô/CAPTCHA, ritmo baixo. Antes de coleta em volume, checar termos da loja. Skill `adicionar-loja`.
- Nunca commitar segredos. `.env` fica fora do git.

## Agentes e skills (em `.claude/`)
Agentes: `qa-bdd` (escreve/roda testes), `revisor` (revisa PR contra as regras acima), `coletor-lojas` (integração por loja).
Skills: `fluxo-desenvolvimento`, `escrever-teste-bdd`, `adicionar-loja`.

## Documentos
`docs/arquitetura.md` (topologia e fluxo) · `docs/decisoes.md` (Vercel, banco, testes) · `docs/fontes.md` (o que cada loja permite) · `docs/testes.md`.
