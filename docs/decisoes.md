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
