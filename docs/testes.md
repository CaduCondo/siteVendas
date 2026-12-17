# Testes: como rodar no seu computador

Pré-requisitos: Node 20+ e Git.

```bash
git clone https://github.com/CaduCondo/siteVendas && cd siteVendas
git checkout develop
npm install
npx playwright install chromium     # baixa o navegador de teste (uma vez)
```

| Quero | Comando |
|---|---|
| Regras do comparador (rápido) | `npm test` |
| Tudo do BDD (API + web + celular) | `npm run bdd` |
| **Ver os testes rodando, com botão de play** | `npm run bdd:ver` |
| Ver no navegador, em câmera lenta | `npm run bdd:headed` |
| Só API / só web / só celular | `npm run bdd:api` · `bdd:web` · `bdd:mobile` |
| Abrir o relatório da última execução | `npm run bdd:relatorio` |
| Testar um ambiente publicado | `BASE_URL=https://... npm run bdd:api` |
| Teste de fumaça (só leitura, serve para produção) | `BASE_URL=https://... npm run smoke` |

No Windows (PowerShell): `$env:BASE_URL="https://..."; npm run bdd:api`.

Escrever teste novo: veja `.claude/skills/escrever-teste-bdd/SKILL.md`.
Variáveis úteis: `SLOWMO` (ms entre ações), `VIDEO=1` (grava vídeo nas falhas), `CHROMIUM_PATH` (navegador próprio).
