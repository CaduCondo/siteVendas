// Imprime em Markdown o resumo das camadas gravadas (usado pela fumaça pós-deploy). Sem histórico: só o resultado.
import { lerCamadas } from './camadas.js';
import { secaoCamadas } from './relatar.js';
const camadas = lerCamadas();
console.log(['# Camadas contra o site publicado', ...secaoCamadas(camadas, null)].join('\n'));
