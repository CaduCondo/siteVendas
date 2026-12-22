# Decisões de arquitetura

## 1. Precisa de Vercel? **Sim, para o site e a API. Não para a coleta pesada.**
- **Por quê:** deploy automático a cada PR (cada PR ganha um endereço de teste: é a nossa "homologação"), produção na `main`,
  funções para a API, certificado e domínio inclusos. Combina com o fluxo `develop → main`.
- **Cuidados:** o plano gratuito (Hobby) é para uso pessoal/não comercial. Ao vender de verdade, é preciso plano pago (Pro).
  Coletor de preços **não** deve rodar em função da Vercel (tempo limitado, IP de datacenter chama bloqueio): roda em
  GitHub Actions agendado ou no computador do CaDu no começo, e depois em um worker próprio.
- **Alternativa se não quiser Vercel:** Render ou Railway com o mesmo código Node. Nada no código prende à Vercel (usa só `api/` + `public/`).
- Hoje o projeto **ainda não foi publicado** na Vercel; a issue de deploy cobre isso.

## 2. Banco de dados: **Postgres na Neon** (+ Drizzle ORM)
- **Por quê Postgres:** histórico de preços, junções (produto × oferta × loja × pedido), transações para pedidos. Dado relacional.
- **Por quê Neon:** plano gratuito, Postgres de verdade, *branching* (um banco temporário por PR, combina com o fluxo de preview) e integra pela Vercel Marketplace.
  Confirmar limites do plano gratuito na [página de planos da Neon](https://neon.com/docs/introduction/free-plan) antes de depender dele.
- **Drizzle** para tipos e migrações versionadas no repositório.
- **Alternativas consideradas:** Turso (SQLite na borda, bom e barato, mas menos adequado a relatórios/transações), CockroachDB Serverless, Postgres próprio num VPS (mais trabalho de operação). Não usar Supabase/Firebase (cota gratuita já consumida).
- Até a issue do banco, os dados vêm de `data/ofertas-amostra.json`.

## 3. Testes: **Playwright + playwright-bdd** (Gherkin em português)
- Um só framework para **API** (`request`), **web** (Chromium) e **mobile web** (dispositivo simulado, toque e tela).
- BDD real: arquivos `.feature` em português viram testes Playwright.
- **Ver rodando:** `npm run bdd:ver` abre a interface do Playwright (botão de play, linha do tempo, passo a passo). `npm run bdd:headed` abre o navegador visível em câmera lenta.
- CI no GitHub Actions roda tudo a cada PR; relatório HTML e traces ficam como artefato se falhar.
- **App nativo (Android/iOS):** quando existir app, adicionar Appium + WebdriverIO com os mesmos `.feature`. Até lá, mobile = web mobile.
- Alternativas: Cucumber.js + Selenium (mais pesado, sem modo de depuração visual tão bom); Cypress (sem mobile nativo, API menos natural).

## 4. Fora de escopo por enquanto
Pagamento, compra automática nas lojas, rastreio de entrega e carrinho 3D (ver backlog, fases 2 e 3). Preço condicional (app/cartão/atacado) fica fora até decisão registrada.

## 22/12/2026 · A fase 1 passa a incluir carrinho, checkout e pagamento (simulado)
- **Mudança de escopo (pedido do CaDu):** a fase 1 deixa de ser só comparador. Agora tem catálogo completo (todo produto de pelo menos 1 mercado), imagens, tela de detalhe com comparação, carrinho e checkout até a confirmação do pagamento.
- **Comparação na tela do produto: anônima** ("Fonte 1, 2, 3"), sem nome nem link de loja. Mantém a regra nº 1. O nome real só existe no uso interno (`_interno`).
- **Pagamento: simulador por enquanto.** `src/pagamento.js` tem a interface de um gateway (`cobrar`); cartões de teste aprovado (4242…) e recusado (4000…0002) e Pix de teste. Trocar por Mercado Pago/Pagar.me é criar outro módulo. Nenhum dado de cartão é guardado nem registrado. Provedor real: issue #60.
- **Pedido sem banco:** o servidor confere preços na hora e devolve o pedido; a tela guarda no navegador. Guardar pedidos de verdade depende da issue #8 (banco).
- **Frete e prazo são estimativas** (R$ 9,90 por entrega, grátis a partir de R$ 150): o valor real depende das lojas (issue #23).
- **Imagens passam pelo nosso endereço** (`/api/imagem`) para o cliente não ver o endereço da loja; sem imagem aparece uma imagem padrão.
- **Compra de verdade nas lojas** (nosso sistema comprando no site de cada mercado) continua sem implementação: precisa de parceria ou API autorizada (issue #23).
