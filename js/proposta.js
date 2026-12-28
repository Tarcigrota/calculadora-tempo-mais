// Transforma os números em texto: valores em reais, condições de pagamento e proposta.
(() => {
  const { TIPOS } = globalThis.Dados;
  const { numero } = globalThis.Calculo;

  const reais = (valor) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const emHoras = (valor) => `${(Math.round(valor * 10) / 10).toLocaleString('pt-BR')} h`;
  const emDias = (dias) => `${dias} ${dias === 1 ? 'dia útil' : 'dias úteis'}`;
  const tituloDoProjeto = (projeto) => projeto.nome || TIPOS[projeto.tipo].nome;

  function listarCondicoes(pagamento) {
    const { desconto, aVista, entrada, valorEntrada, saldo, parcelas, valorParcela } = pagamento;
    const condicoes = [
      { nome: desconto ? `À vista (−${desconto.toLocaleString('pt-BR')}%)` : 'À vista', valor: reais(aVista) },
    ];
    if (entrada > 0 && entrada < 100) {
      condicoes.push({
        nome: `Entrada ${entrada.toLocaleString('pt-BR')}% + saldo na entrega`,
        valor: `${reais(valorEntrada)} + ${reais(saldo)}`,
      });
    }
    if (parcelas > 1) {
      condicoes.push({ nome: `Parcelado em ${parcelas}x`, valor: `${parcelas}x de ${reais(valorParcela)}` });
    }
    return condicoes;
  }

  function montarProposta(projeto, orcamento, condicoes) {
    const linhas = [`Proposta TEMPO+ — ${tituloDoProjeto(projeto)}`];
    if (projeto.cliente) linhas.push(`Para: ${projeto.cliente}`);
    linhas.push(
      '',
      'O que está incluso:',
      ...projeto.etapas.filter((etapa) => numero(etapa.horas) > 0).map((etapa) => `• ${etapa.nome}`),
      '',
      `Prazo estimado: ${emDias(orcamento.dias)} após a aprovação.`,
      '',
      `Investimento: ${reais(orcamento.preco)}`,
      'Formas de pagamento:',
      ...condicoes.map(({ nome, valor }) => `• ${nome}: ${valor}`),
    );
    if (projeto.temMensalidade) {
      linhas.push(
        '',
        `Manutenção mensal (opcional): ${reais(orcamento.mensalidade)}/mês, com suporte e ajustes de até ${emHoras(numero(projeto.horasSuporte))} por mês.`,
      );
    }
    linhas.push('', 'Proposta válida por 15 dias.', '', 'TEMPO+ — Mais tempo para o que importa.');
    return linhas.join('\n');
  }

  globalThis.Proposta = { reais, emHoras, emDias, tituloDoProjeto, listarCondicoes, montarProposta };
})();
