const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/dados.js');
require('../js/calculo.js');
require('../js/proposta.js');

const { CONFIG_INICIAL, novoProjeto } = globalThis.Dados;
const { calcularOrcamento, calcularPagamento } = globalThis.Calculo;
const { listarCondicoes, montarProposta } = globalThis.Proposta;

// O formato em reais usa um espaço especial; trocamos por espaço comum para comparar.
const gerar = (projeto) => {
  const orcamento = calcularOrcamento(CONFIG_INICIAL, projeto);
  const condicoes = listarCondicoes(calcularPagamento(orcamento.preco, projeto));
  return montarProposta(projeto, orcamento, condicoes).replaceAll('\u00a0', ' ');
};

test('proposta traz cliente, projeto, preço, pagamento e mensalidade', () => {
  const texto = gerar({ ...novoProjeto('agenda'), cliente: 'Salão da Ana', nome: 'Agenda do salão' });
  assert.match(texto, /Proposta TEMPO\+ — Agenda do salão/);
  assert.match(texto, /Para: Salão da Ana/);
  assert.match(texto, /Investimento: R\$ [\d.]+,\d{2}/);
  assert.match(texto, /À vista \(−5%\)/);
  assert.match(texto, /Parcelado em 3x/);
  assert.match(texto, /Manutenção mensal \(opcional\)/);
});

test('proposta não mostra ao cliente o piso, o lucro nem o valor-hora', () => {
  assert.doesNotMatch(gerar(novoProjeto('site')), /piso|lucro|valor-hora/i);
});

test('proposta omite o que não foi oferecido', () => {
  const texto = gerar({ ...novoProjeto('landing'), temMensalidade: false, desconto: 0, entrada: 0, parcelas: 1 });
  assert.doesNotMatch(texto, /Manutenção|Entrada|Parcelado|Para:/);
  assert.match(texto, /À vista: /);
});
