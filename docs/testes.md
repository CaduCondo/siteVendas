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

## Relatório do CI e histórico de tempos (issue #61)
A cada execução do CI (`.github/workflows/ci.yml`) o job **Relatório e histórico de tempos** monta um relatório em
Markdown (`tools/ci/relatar.js`), mostrado no resumo da execução no GitHub e guardado no artefato `relatorio-ci`:
resultado (✅ passou / ❌ falhou), cenários que falharam com o erro, os 10 cenários mais lentos, os que ficaram
**mais lentos** ou **mais rápidos** que na execução anterior (diferença menor que 0,5 s ou 5% conta como igual) e as últimas 3 execuções.

Em `develop` (DEV) e `main` (PROD) o tempo de cada etapa e de cada cenário é gravado na branch **`ci-historico`**
(`dev.json` e `prod.json`, só as últimas 5 execuções de cada). É a base da comparação e serve como teste de performance.
Padrão copiado do projetoOrcamento. **Camadas extras (segurança, contrato, carga, acessibilidade, mutação...): ver `docs/relatorio-ci.md` e `docs/auditoria-testes.md`.**
