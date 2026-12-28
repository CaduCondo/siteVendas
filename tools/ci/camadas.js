// Formato único das camadas de teste do relatório do CI (versão 1). Documentado em docs/relatorio-ci.md.
// Cada camada (segurança, carga, acessibilidade...) grava relatorio-ci/camadas/<id>.json; o relatar.js junta tudo.
// Este arquivo não depende de nada do siteVendas: pode ser copiado como está para os outros projetos do CaDu.
import fs from 'node:fs';
import path from 'node:path';

export const VERSAO_FORMATO = 1;
export const STATUS = ['passou', 'aviso', 'falhou', 'pulado'];
export const DIR_CAMADAS = process.env.DIR_CAMADAS || 'relatorio-ci/camadas';

/** Cria uma camada válida. metricas: [{ nome, valor, unidade?, limite?, melhor?: 'menor'|'maior' }]; achados: [{ severidade, titulo, detalhe? }]. */
export function criarCamada({ id, nome, icone = '🧪', status, resumo = '', metricas = [], achados = [], duracaoSeg = null }) {
  if (!/^[a-z0-9-]+$/.test(id || '')) throw new Error(`id de camada inválido: ${id}`);
  if (!STATUS.includes(status)) throw new Error(`status inválido: ${status}`);
  return { versao: VERSAO_FORMATO, id, nome, icone, status, resumo, metricas, achados, duracaoSeg };
}

export function gravarCamada(camada, dir = DIR_CAMADAS) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${camada.id}.json`), JSON.stringify(camada, null, 1));
  return camada;
}

export function lerCamadas(dir = DIR_CAMADAS) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().flatMap((f) => {
    try {
      const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      return c && c.versao === VERSAO_FORMATO && STATUS.includes(c.status) ? [c] : [];
    } catch { return []; }
  });
}

/** Camada falhou = reprova o CI. "aviso" e "pulado" aparecem no relatório mas não reprovam. */
export const reprova = (camada) => camada.status === 'falhou';

/** Metricas com limite: dentro do limite? (melhor 'menor': valor <= limite; 'maior': valor >= limite). */
export function dentroDoLimite(m) {
  if (m.limite == null) return true;
  return (m.melhor || 'menor') === 'menor' ? m.valor <= m.limite : m.valor >= m.limite;
}

/** Roda uma função e devolve a camada; se ela lançar erro, a camada fica "falhou" com o erro (nunca some em silêncio). */
export async function medirCamada(base, fn) {
  const t = Date.now();
  try {
    const r = await fn();
    return criarCamada({ ...base, ...r, duracaoSeg: Math.round((Date.now() - t) / 100) / 10 });
  } catch (erro) {
    return criarCamada({ ...base, status: 'falhou', resumo: `Erro ao rodar a camada: ${erro.message}`, achados: [{ severidade: 'alta', titulo: 'A camada não conseguiu rodar', detalhe: String(erro.stack || erro).slice(0, 600) }], duracaoSeg: Math.round((Date.now() - t) / 100) / 10 });
  }
}
