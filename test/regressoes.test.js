// Regressões dos bugs achados na bateria exploratória de 20/12/2026 (issues #37 a #44).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { identificar, lerMedida, lerQuantidade, ehKit } from '../src/normalizar.js';
import { comparar, ordenar, buscar } from '../src/comparar.js';

const oferta = (loja, nome, preco, extra = {}) => ({ loja, nome, preco, url: '', coletadoEm: '', ...extra });
const chave = (nome) => identificar(nome)?.chave ?? null;

// #37
test('#37 Pepsi Black não é o mesmo produto que Pepsi Cola', () => {
  assert.notEqual(chave('Refrigerante Pepsi Black 2,5L'), chave('Refrigerante Pepsi Cola 2,5L'));
  assert.equal(identificar('Refrigerante Pepsi Black 2,5L').linha, 'zero');
});

// #38
test('#38 sabor desconhecido não vira Original: fica de fora até alguém revisar', () => {
  assert.equal(identificar('Refrigerante Coca-Cola Sabor Cereja 2L'), null);
  assert.equal(identificar('Coca-Cola Vanilla 2L'), null);
  assert.equal(identificar('Refrigerante Coca-Cola Triple Z Zero Açúcar e Zero Cafeína Lata 350ml'), null);
});

test('#38 nomes normais de cada loja continuam sendo reconhecidos', () => {
  for (const nome of [
    'Refrigerante Zero Açúcar Coca-Cola Garrafa 2L',
    'Refrigerante Coca Cola Sem Açúcar Garrafa Pet 2 Litros',
    'Refrigerante Original Coca-Cola Garrafa Pet 2l',
    'Refrigerante Coca-Cola Zero açúcar Sleek 310ml',
    'Coca-Cola Sabor Sem Açúcar PET 2L - Pack com 6',
    'Refrigerante Fanta Uva Zero Açúcar Garrafa 2L',
    'Refrigerante Sprite Original 2L',
    'Refrigerante Pepsi Cola 2L',
    'Refrigerante Coca-Cola e Fanta Guaraná Pack 2x2L'.replace(' e Fanta Guaraná', ''),
  ]) {
    assert.ok(identificar(nome), `deveria reconhecer: ${nome}`);
  }
});

// #39
test('#39 medida em Lt/LT/Lts é reconhecida', () => {
  assert.deepEqual(lerMedida('Refrigerante Coca-Cola 2Lt'), { valor: 2000, unidade: 'ml' });
  assert.deepEqual(lerMedida('Coca-Cola 2 LT'), { valor: 2000, unidade: 'ml' });
  assert.deepEqual(lerMedida('Coca-Cola 1,5 Lts'), { valor: 1500, unidade: 'ml' });
  assert.equal(chave('Refrigerante Coca-Cola 2Lt'), chave('Refrigerante Coca-Cola Original 2L'));
});

// #40
test('#40 pack em "12 latas", "Cx 12", "caixa com 12" e "fardo 12"', () => {
  assert.equal(lerQuantidade('Coca-Cola Lata 350ml 12 latas'), 12);
  assert.equal(lerQuantidade('Coca-Cola Lata 350ml Cx 12'), 12);
  assert.equal(lerQuantidade('Coca-Cola Lata 350ml caixa com 12'), 12);
  assert.equal(lerQuantidade('Coca-Cola Lata 350ml fardo 12'), 12);
  assert.equal(lerQuantidade('Coca-Cola 2L 6 garrafas'), 6);
  assert.equal(lerQuantidade('Refrigerante Coca-Cola Lata 350ml'), 1);
  assert.equal(lerQuantidade('Refrigerante Coca-Cola 2L'), 1);
});

test('#40 pack de 12 latas compete pelo preço de cada lata', () => {
  const itens = comparar([
    oferta('giga', 'Coca-Cola Original Lata 350ml 12 latas', 42),
    oferta('tenda', 'Refrigerante Original Coca-Cola Lata 350ml', 4.29),
  ]);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].preco, 3.5);
  assert.equal(itens[0].quantidadeMinima, 12);
});

// #41
test('#41 preço 0, negativo, vazio ou NaN nunca vence', () => {
  const base = oferta('tenda', 'Refrigerante Coca-Cola Original 2L', 12.49);
  for (const ruim of [0, -5, NaN, null, undefined, '10,99']) {
    for (const ordem of [[base, oferta('giga', 'Refrigerante Original Coca-Cola 2l', ruim)],
                         [oferta('giga', 'Refrigerante Original Coca-Cola 2l', ruim), base]]) {
      const [item] = comparar(ordem);
      assert.equal(item.preco, 12.49, `preço inválido ${String(ruim)} venceu`);
      assert.equal(item.lojasComparadas, 1);
    }
  }
});

test('#41 produto só com preço inválido some do catálogo', () => {
  assert.equal(comparar([oferta('giga', 'Refrigerante Coca-Cola Original 2L', 0)]).length, 0);
});

test('#41 preço condicional inválido é ignorado', () => {
  const [item] = comparar(
    [oferta('giga', 'Refrigerante Coca-Cola Original 2L', 12.59, { precoCondicional: { valor: 0, condicao: 'app' } })],
    { usarPrecoCondicional: true },
  );
  assert.equal(item.preco, 12.59);
});

// #42
test('#42 ordem inválida volta para o padrão (nome), sem erro', () => {
  const itens = comparar([
    oferta('tenda', 'Refrigerante Coca-Cola Original 2L', 12.49),
    oferta('tenda', 'Refrigerante Coca-Cola Original 1L', 5.99),
  ]);
  const padrao = ordenar(itens, 'nome').map((i) => i.chave);
  for (const ruim of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', '', undefined, null, 42]) {
    assert.deepEqual(ordenar(itens, ruim).map((i) => i.chave), padrao, `ordem=${String(ruim)}`);
  }
});

// #43
test('#43 busca entende "2 litros", "2 lt" e "2l" como a mesma medida', () => {
  const itens = comparar([
    oferta('tenda', 'Refrigerante Coca-Cola Original 2L', 12.49),
    oferta('tenda', 'Refrigerante Coca-Cola Original 2,5L', 10.89),
  ]);
  for (const termo of ['coca 2 litros', 'coca 2 lt', 'coca 2l', 'coca 2L', 'coca 2 Litros']) {
    const r = buscar(itens, termo);
    assert.equal(r.length, 1, termo);
    assert.equal(r[0].chave, 'coca-cola|original|2000ml', termo);
  }
  assert.equal(buscar(itens, 'coca 2,5 litros')[0].chave, 'coca-cola|original|2500ml');
});

// #44
test('#44 Kit Kat não é kit; kit de verdade continua fora', () => {
  assert.equal(ehKit('Chocolate Kit Kat 41g'), false);
  assert.equal(ehKit('Biscoito Skittles 38g'), false);
  assert.equal(ehKit('Kit 4x Coca-Cola sem Açúcar Pet 2L'), true);
  assert.equal(ehKit('Kit Refrigerante Coca-Cola Original + Fanta Guaraná 2l Cada'), true);
  assert.equal(ehKit('Refrigerante Coca-Cola e Fanta Guaraná Pack 2x2L'), true);
});
