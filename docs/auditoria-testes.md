# Auditoria dos testes (28/12/2026) · issue #88

Pergunta do CaDu: "se o sistema errar, ou uma funcionalidade nova quebrar algo, a automação acha?"

## Como medimos
- **Cobertura** (`node --test --experimental-test-coverage`): 97% das linhas, 88% dos ramos nas regras.
- **Mutação** (Stryker, `npm run mutacao`): planta ~1300 defeitos no código (troca `>` por `<`, apaga uma palavra, inverte um `if`…) e vê se algum teste reclama. É a medida de verdade: cobertura só diz que a linha *rodou*, mutação diz que ela *está vigiada*.
- **Rodada completa**: 64 testes unitários e 81 cenários BDD (API, web, celular) passavam antes de mexermos.

## O que encontramos
| Achado | Situação |
|---|---|
| Cobertura alta enganava: nota de mutação real era **58%** (categorias 14%, produto 28%). Mudar uma palavra da lista de seções ou da leitura de medida passava sem nenhum teste reclamar | Reforçado: 90 testes novos. Nota agora **70,5%** (categorias 97%). Meta 80%, seguir em #88 |
| **Bug real**: "água sanitária" era classificada em Bebidas e "creme dental" em Laticínios | Corrigido (#95) com teste de regressão |
| **Servidor** com corpo de requisição gigante deixava a conexão quebrada (o seguinte pedido falhava) | Corrigido (`connection: close`) + teste de segurança |
| **Sem cabeçalhos de segurança** (CSP, nosniff, anti-iframe...) no site e na Vercel | Adicionados em `src/seguranca.js` e `vercel.json`, com teste que garante que os dois são iguais |
| Páginas de produto, carrinho e checkout sem landmark `main` (leitor de tela) | Corrigido; axe passa nas 4 telas, computador e celular |
| 4 vulnerabilidades **moderadas** em dependências de desenvolvimento (minimatch, qs) | Aviso no relatório; nenhuma alta/crítica |
| Lacunas **ainda abertas**: comparar.js 61%, pedido.js 63%, produto.js 60%, normalizar.js 69% de nota de mutação; sem teste visual (screenshots); sem teste de pagamento real (só simulador); sem DAST (ZAP) | Próximos passos abaixo |

## Pontos fortes
Regras do negócio com testes próprios (cliente não vê loja, preço 0 ignorado, kit ignorado); BDD em português cobrindo a jornada de compra; relatório com tempos desde #61.

## Pontos fracos (honestos)
- BDD de web usa o servidor local com a **amostra de dados**: não prova nada sobre dados reais das lojas (Fase 2).
- Testes de web verificam o que aparece, não o visual (cor, alinhamento).
- Mutação só vigia as regras (`src/` + `public/validacao.js`), não as rotas nem a página.
- Teste de carga mede um servidor só, em máquina compartilhada do CI: serve para ver *piora*, não para dimensionar produção.

## Próximos passos sugeridos (decisões do CaDu)
1. Subir a mutação para 80% (comparar/pedido/produto): ~1 dia.
2. Teste visual (screenshots comparadas): precisa decidir se vale o ruído de mudanças de layout.
3. DAST com OWASP ZAP contra o preview da Vercel: precisa autorizar rodar contra o site publicado.
4. Stress/soak em ambiente real: quando houver banco e lojas reais (Fase 2).
5. Lighthouse (nota de desempenho do navegador) no relatório.
