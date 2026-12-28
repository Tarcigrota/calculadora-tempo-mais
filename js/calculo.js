// Regras de preço. Este arquivo não mexe na tela: recebe números e devolve números.
(() => {
  const { COMPLEXIDADES, PRAZOS } = globalThis.Dados;

  // Converte o que veio do campo em número entre min e max. Vazio ou texto viram o mínimo.
  function numero(valor, min = 0, max = Infinity) {
    const n = parseFloat(String(valor).replace(',', '.'));
    return Math.min(Math.max(Number.isFinite(n) ? n : min, min), max);
  }

  // Arredonda para cima até o próximo múltiplo. A limpeza de casas decimais evita
  // que uma sobra invisível do computador (2310,0000000000005) vire R$ 2.320.
  function arredondarParaCima(valor, multiplo) {
    return Math.ceil(Number((valor / multiplo).toFixed(6))) * multiplo;
  }

  function calcularOrcamento(config, projeto) {
    const lucro = numero(config.lucro) / 100;
    const imposto = numero(config.imposto, 0, 60) / 100;

    // 1. Quanto vale uma hora
    const valorHora = (numero(config.renda) + numero(config.fixos)) / numero(config.horasMes, 1);

    // 2. Horas do projeto, com a folga para imprevistos
    const horas = projeto.etapas.reduce((soma, etapa) => soma + numero(etapa.horas), 0);
    const horasComFolga = horas * (1 + numero(projeto.folga) / 100);

    // 3. Custo: tempo, folga, complexidade e prazo, gastos do projeto
    const complexidade = COMPLEXIDADES[projeto.complexidade];
    const prazo = PRAZOS[projeto.prazo];
    const tempo = horas * valorHora;
    const folga = (horasComFolga - horas) * valorHora;
    const ajuste = horasComFolga * valorHora * (complexidade.fator * prazo.fator - 1);
    const custos = numero(projeto.custos);
    const custoTotal = tempo + folga + ajuste + custos;

    // 4. Preço: soma o lucro e divide por (1 - imposto), porque o imposto incide sobre o preço cheio
    const preco = arredondarParaCima((custoTotal * (1 + lucro)) / (1 - imposto), 10);
    const piso = arredondarParaCima(custoTotal / (1 - imposto), 10);
    const valorImposto = preco * imposto;
    const valorLucro = preco - valorImposto - custoTotal;

    // 5. Mensalidade de manutenção
    const custoMensal = numero(projeto.horasSuporte) * valorHora + numero(projeto.custosMensais);
    const mensalidade = projeto.temMensalidade
      ? arredondarParaCima((custoMensal * (1 + lucro)) / (1 - imposto), 5)
      : 0;

    // 6. Prazo em dias úteis
    const horasPorDia = numero(config.horasDia, 0.5) * prazo.ritmo;
    const dias = arredondarParaCima(horasComFolga / horasPorDia, 1);

    return {
      valorHora,
      horas,
      horasComFolga,
      preco,
      piso,
      mensalidade,
      dias,
      horasPorDia,
      valorHoraReal: horasComFolga ? preco / horasComFolga : 0,
      composicao: { tempo, folga, ajuste, custos, lucro: valorLucro, imposto: valorImposto },
    };
  }

  function calcularPagamento(preco, projeto) {
    const desconto = numero(projeto.desconto, 0, 100);
    const entrada = numero(projeto.entrada, 0, 100);
    const parcelas = Math.round(numero(projeto.parcelas, 1));
    const valorEntrada = (preco * entrada) / 100;
    return {
      desconto,
      aVista: preco * (1 - desconto / 100),
      entrada,
      valorEntrada,
      saldo: preco - valorEntrada,
      parcelas,
      valorParcela: preco / parcelas,
    };
  }

  globalThis.Calculo = { numero, calcularOrcamento, calcularPagamento };
})();
