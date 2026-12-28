# Relatório do CI por camadas (formato único, versão 1)

Objetivo: **todo tipo de teste aparece no mesmo relatório**, em DEV (`develop`) e PROD (`main`), e o formato é igual
em todos os projetos do CaDu. Para reaproveitar em outro projeto, copie `tools/ci/camadas.js` e `tools/ci/relatar.js`
(não dependem do siteVendas) e faça cada camada gravar um arquivo no formato abaixo.

## O arquivo de uma camada
`relatorio-ci/camadas/<id>.json`:

```json
{
  "versao": 1,
  "id": "carga",
  "nome": "Desempenho e carga",
  "icone": "⚡",
  "status": "passou",
  "resumo": "1873 pedidos com 20 usuários em 8s",
  "metricas": [{ "nome": "p95", "valor": 116, "unidade": "ms", "limite": 250, "melhor": "menor" }],
  "achados": [{ "severidade": "alta", "titulo": "p95 acima do orçamento", "detalhe": "300ms (limite 250)" }],
  "duracaoSeg": 8.3
}
```

- `status`: `passou` · `aviso` (aparece, não reprova) · `falhou` (reprova o CI) · `pulado`.
- `metricas`: números que o relatório compara com a execução anterior (mudança de 10% ou mais é destacada como piorou/melhorou). `melhor` diz o sentido bom (`menor` ou `maior`); `limite` é a meta: passou do limite = ❌.
- `achados`: o que deve ser lido por uma pessoa (`alta`, `media`, `baixa`).
- Uma camada que dá erro ao rodar vira `falhou` (`medirCamada`), nunca some em silêncio.

## O que o relatório mostra
Resultado geral (✅/❌ no título) · etapas com tempo e comparação · cenários que falharam · 10 mais lentos e quem ficou mais lento/rápido ·
**Camadas de teste** (tabela, metas e limites, achados, comparação com a anterior) · últimas 3 execuções.
Fica no resumo da execução no GitHub e no artefato `relatorio-ci`; o histórico das 5 últimas (inclusive métricas das camadas) fica na branch `ci-historico` (`dev.json`/`prod.json`).

## Camadas do siteVendas
| Camada | Comando | Reprova quando | Onde roda |
|---|---|---|---|
| Unitários (regras) | `npm test` | qualquer falha | todo CI |
| BDD API/web/celular | `npm run bdd` | qualquer cenário falha | todo CI |
| 🛡️ Segurança (cabeçalhos, OWASP básico) | `npm run seguranca` | cabeçalho faltando, 500 com entrada maliciosa, arquivo interno exposto, servidor cai | CI + site publicado |
| 📜 Contrato da API + "cliente nunca vê a loja" | `npm run contrato` | formato mudou ou apareceu nome/site de loja | CI + site publicado |
| 🔐 Dependências e segredos | `npm run dependencias` | vulnerabilidade alta/crítica ou segredo no código (moderada = aviso) | todo CI |
| ♿ Acessibilidade (axe, WCAG A/AA) | `npm run acessibilidade` | problema sério/crítico (leve = aviso) | todo CI |
| ⚡ Desempenho e carga | `npm run carga` | p95 > 250 ms (local) / 1,5 s (publicado) ou qualquer erro | CI + site publicado |
| 🧬 Mutação | `npm run mutacao` | nota geral abaixo de 65% (meta: 80%) (arquivo fraco = aviso) | job próprio (lento) |
| 🔁 Estabilidade (testes instáveis) | `npm run estabilidade` | qualquer teste que ora passa e ora falha | CI da `main` |

Stress e soak (carga alta e longa): `CARGA_USUARIOS=100 CARGA_SEGUNDOS=600 npm run carga`. Fica manual até existir ambiente real (Fase 2).

## Teste pós-deploy (produção)
`.github/workflows/smoke.yml` roda depois de cada deploy de produção: fumaça + contrato + segurança + carga leve contra a URL publicada (somente leitura) e escreve as camadas no resumo da execução.
