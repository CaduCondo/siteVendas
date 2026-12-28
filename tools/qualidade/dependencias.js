// Camada DEPENDÊNCIAS E SEGREDOS (#90): npm audit (vulnerabilidades conhecidas) + varredura de segredos nos arquivos versionados.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { gravarCamada, medirCamada } from '../ci/camadas.js';

const SEGREDOS = [
  [/AKIA[0-9A-Z]{16}/, 'chave da AWS'], [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'chave privada'],
  [/gh[pousr]_[A-Za-z0-9]{30,}/, 'token do GitHub'], [/sk_live_[A-Za-z0-9]{16,}/, 'chave secreta de pagamento'],
  [/eyJhbGciOi[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\./, 'token JWT'], [/(?:api[_-]?key|secret|senha|password)\s*[:=]\s*['"][^'"\s]{12,}['"]/i, 'segredo no código'],
];

const camada = await medirCamada({ id: 'dependencias', nome: 'Dependências e segredos', icone: '🔐' }, async () => {
  const achados = []; let status = 'passou';
  const a = spawnSync('npm', ['audit', '--json'], { encoding: 'utf8' });
  let vul = { info: 0, low: 0, moderate: 0, high: 0, critical: 0 }; let auditou = true;
  try { vul = { ...vul, ...JSON.parse(a.stdout).metadata.vulnerabilities }; } catch { auditou = false; }
  if (!auditou) { status = 'aviso'; achados.push({ severidade: 'media', titulo: 'npm audit não conseguiu rodar (sem rede?)', detalhe: String(a.stderr || '').slice(0, 200) }); }
  if (vul.high + vul.critical > 0) { status = 'falhou'; achados.push({ severidade: 'alta', titulo: `${vul.high} alta(s) e ${vul.critical} crítica(s) nas dependências`, detalhe: 'rode npm audit para ver quais' }); }
  else if (vul.moderate + vul.low > 0) { if (status === 'passou') status = 'aviso'; achados.push({ severidade: 'media', titulo: `${vul.moderate} moderada(s) e ${vul.low} baixa(s) nas dependências`, detalhe: 'npm audit' }); }

  const arquivos = spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout.split('\n').filter((f) => f && !/package-lock\.json$|\.(png|jpg|svg|ico)$/.test(f) && !f.startsWith('test'));
  let achouSegredo = 0;
  for (const f of arquivos) {
    let t; try { t = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const [re, nome] of SEGREDOS) if (re.test(t)) { achouSegredo++; achados.push({ severidade: 'alta', titulo: `Possível ${nome} em ${f}` }); }
  }
  if (achouSegredo) status = 'falhou';
  if (fs.existsSync('.env') && spawnSync('git', ['check-ignore', '.env']).status !== 0) { status = 'falhou'; achados.push({ severidade: 'alta', titulo: '.env não está no .gitignore' }); }
  return {
    status, achados,
    resumo: `${arquivos.length} arquivos varridos; vulnerabilidades: ${vul.critical} críticas, ${vul.high} altas, ${vul.moderate} moderadas, ${vul.low} baixas`,
    metricas: [{ nome: 'críticas+altas', valor: vul.critical + vul.high, unidade: '', limite: 0, melhor: 'menor' }, { nome: 'moderadas+baixas', valor: vul.moderate + vul.low, unidade: '' }, { nome: 'segredos achados', valor: achouSegredo, unidade: '', limite: 0, melhor: 'menor' }],
  };
});
gravarCamada(camada);
console.log(`${camada.icone} ${camada.nome}: ${camada.status} · ${camada.resumo}`);
for (const x of camada.achados) console.log(` - [${x.severidade}] ${x.titulo}`);
process.exit(camada.status === 'falhou' ? 1 : 0);
