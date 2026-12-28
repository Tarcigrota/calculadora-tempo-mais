const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/dados.js');
require('../js/calculo.js');

const { ETAPAS, TIPOS, novoProjeto } = globalThis.Dados;
const { numero, calcularOrcamento, calcularPagamento } = globalThis.Calculo;

// Valor-hora de R$ 50 e projeto de 10 h, para as contas serem fáceis de conferir à mão.
const config = (mudancas) => ({ renda: 4000, fixos: 1000, horasMes: 100, horasDia: 5, lucro: 20, imposto: 0, ...mudancas });
const projeto = (mudancas) => ({
  ...novoProjeto('landing'),
  etapas: [{ nome: 'Design', horas: 4 }, { nome: 'Desenvolvimento', horas: 6 }],
  complexidade: 'simples', prazo: 'normal', folga: 0, custos: 0, temMensalidade: false,
  ...mudancas,
});

test('valor-hora soma renda e custos fixos e divide pelas horas cobradas', () => {
  assert.equal(calcularOrcamento(config(), projeto()).valorHora, 50);
});

test('preço é o custo mais o lucro, e o piso é o custo sem lucro', () => {
  const r = calcularOrcamento(config(), projeto()); // 10 h × R$ 50 = R$ 500
  assert.equal(r.piso, 500);
  assert.equal(r.preco, 600);
});

test('folga, complexidade, prazo e custos entram no preço', () => {
  const r = calcularOrcamento(config({ lucro: 0 }), projeto({ folga: 20, complexidade: 'alta', prazo: 'urgente', custos: 66 }));
  // 12 h × R$ 50 × 1,35 × 1,40 = R$ 1.134; com R$ 66 de custos = R$ 1.200
  assert.equal(r.preco, 1200);
});

test('imposto é calculado sobre o preço cheio, e quem cobra recebe o valor planejado', () => {
  const r = calcularOrcamento(config({ imposto: 20 }), projeto());
  assert.equal(r.preco, 750); // R$ 750 − 20% = R$ 600
  assert.equal(r.composicao.imposto, 150);
});

test('preço e piso sobem para a próxima dezena', () => {
  const r = calcularOrcamento(config({ lucro: 0 }), projeto({ custos: 1 }));
  assert.equal(r.preco, 510);
});

test('sobra decimal do computador não aumenta o preço', () => {
  // A conta exata é (22 h × R$ 72,50 × 1,20 + R$ 60) × 1,10 ÷ 0,94 = R$ 2.310,
  // mas o JavaScript chega a 2310.0000000000005, que subiria para R$ 2.320.
  const r = calcularOrcamento(
    config({ renda: 5000, fixos: 800, horasMes: 80, lucro: 10, imposto: 6 }),
    projeto({ etapas: [{ nome: 'Tudo', horas: 22 }], prazo: 'prioridade', custos: 60 }),
  );
  assert.equal(r.preco, 2310);
});

test('as partes do preço somam o preço em todos os tipos de projeto', () => {
  for (const tipo of Object.keys(TIPOS)) {
    const r = calcularOrcamento(config({ imposto: 6 }), novoProjeto(tipo));
    const soma = Object.values(r.composicao).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(soma - r.preco) < 0.01, tipo);
    assert.ok(r.piso <= r.preco, tipo);
  }
});

test('mensalidade cobre horas, custos e lucro, e zera quando não é oferecida', () => {
  const comSuporte = projeto({ temMensalidade: true, horasSuporte: 2, custosMensais: 25 });
  assert.equal(calcularOrcamento(config(), comSuporte).mensalidade, 150); // (100 + 25) × 1,2
  assert.equal(calcularOrcamento(config(), { ...comSuporte, temMensalidade: false }).mensalidade, 0);
});

test('prazo urgente dobra as horas por dia e reduz os dias', () => {
  assert.equal(calcularOrcamento(config(), projeto()).dias, 2);
  assert.equal(calcularOrcamento(config(), projeto({ prazo: 'urgente' })).dias, 1);
});

test('campos vazios, negativos ou zerados não quebram a conta', () => {
  const r = calcularOrcamento(
    config({ horasMes: '', horasDia: 0, imposto: 100 }),
    projeto({ etapas: [{ nome: 'A', horas: '' }, { nome: 'B', horas: -5 }], folga: -50 }),
  );
  for (const valor of [r.preco, r.piso, r.dias, r.valorHoraReal, r.mensalidade]) assert.equal(valor, 0);
  assert.equal(numero('2,5'), 2.5);
});

test('formas de pagamento', () => {
  const p = calcularPagamento(1000, { desconto: 5, entrada: 40, parcelas: 4 });
  assert.deepEqual(
    [p.aVista, p.valorEntrada, p.saldo, p.valorParcela],
    [950, 400, 600, 250],
  );
});

test('cada tipo de projeto tem uma hora definida para cada etapa', () => {
  for (const [tipo, { horas }] of Object.entries(TIPOS)) assert.equal(horas.length, ETAPAS.length, tipo);
});
