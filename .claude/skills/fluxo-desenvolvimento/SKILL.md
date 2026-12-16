---
name: fluxo-desenvolvimento
description: Use ao começar qualquer mudança no siteVendas: do backlog (issue) ao teste em produção, com branches, PR e testes.
---
# Fluxo de desenvolvimento

1. **Issue primeiro.** Procure no backlog (`gh api repos/CaduCondo/siteVendas/issues`). Se não houver, crie com o template "História" (objetivo + critérios em Gherkin + fora do escopo).
2. **Branch:** `git checkout develop && git pull && git checkout -b feature/NN-nome-curto`.
3. **Teste antes do código:** escreva/atualize o `.feature` (skill `escrever-teste-bdd`). Rode e veja falhar.
4. **Implemente o mínimo** para passar. Respeite as regras do negócio do `CLAUDE.md`.
5. **Rode tudo:** `npm test && npm run bdd`.
6. **PR para `develop`** com o template; `Closes #NN`. Use o agente `revisor` antes de pedir revisão.
7. **Homologação:** após merge em `develop`, testar o preview (`BASE_URL=<preview> npm run bdd`).
8. **Produção:** PR `develop → main`. Depois do deploy, teste de fumaça: `BASE_URL=<prod> npm run bdd:api`.
9. Atualize `docs/` e `CLAUDE.md` se a regra, a arquitetura ou o fluxo mudaram.

Nunca commitar direto em `main`/`develop`. Nunca pular teste para "ficar verde".
