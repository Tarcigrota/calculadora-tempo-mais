// Valores de partida da calculadora: etapas, tipos de projeto e fatores de ajuste.
// Para mudar horas, custos ou percentuais, edite só este arquivo.
(() => {
  const ETAPAS = [
    'Briefing e reunião',
    'Planejamento',
    'Design',
    'Desenvolvimento',
    'Integrações e automações',
    'Testes e ajustes',
    'Treinamento e entrega',
  ];

  // horas: uma para cada etapa acima, na mesma ordem.
  const TIPOS = {
    landing: { nome: 'Landing page', horas: [2, 2, 6, 8, 1, 2, 1], custos: 60, horasSuporte: 1, custosMensais: 30 },
    site: { nome: 'Site institucional', horas: [3, 4, 10, 16, 3, 4, 2], custos: 80, horasSuporte: 2, custosMensais: 40 },
    agenda: { nome: 'Agenda online', horas: [2, 2, 3, 5, 3, 2, 2], custos: 0, horasSuporte: 1, custosMensais: 25 },
    chatbot: { nome: 'Chatbot de WhatsApp', horas: [3, 4, 2, 14, 8, 5, 2], custos: 50, horasSuporte: 2, custosMensais: 60 },
    automacao: { nome: 'Automação de processos', horas: [3, 4, 1, 10, 8, 4, 2], custos: 0, horasSuporte: 2, custosMensais: 40 },
    sistema: { nome: 'Sistema personalizado', horas: [4, 8, 12, 40, 10, 8, 3], custos: 100, horasSuporte: 4, custosMensais: 80 },
    outro: { nome: 'Outro', horas: [2, 2, 0, 0, 0, 2, 1], custos: 0, horasSuporte: 0, custosMensais: 0 },
  };

  const COMPLEXIDADES = {
    simples: { nome: 'Simples', fator: 1, descricao: 'sem ajuste' },
    media: { nome: 'Média', fator: 1.15, descricao: '+15%' },
    alta: { nome: 'Alta', fator: 1.35, descricao: '+35%' },
  };

  // ritmo: quantas vezes as horas por dia aumentam para cumprir o prazo.
  const PRAZOS = {
    normal: { nome: 'Normal', fator: 1, ritmo: 1, descricao: 'sem ajuste' },
    prioridade: { nome: 'Prioridade', fator: 1.2, ritmo: 1.5, descricao: '+20%' },
    urgente: { nome: 'Urgente', fator: 1.4, ritmo: 2, descricao: '+40%' },
  };

  // Números de exemplo. Cada pessoa informa os seus na tela, e eles ficam só no navegador dela.
  const CONFIG_INICIAL = {
    renda: 3000,
    fixos: 500,
    horasMes: 100,
    horasDia: 5,
    lucro: 15,
    imposto: 0,
  };

  function novoProjeto(tipo) {
    const modelo = TIPOS[tipo];
    return {
      cliente: '',
      nome: '',
      tipo,
      etapas: ETAPAS
        .map((nome, i) => ({ nome, horas: modelo.horas[i] }))
        .filter((etapa) => etapa.horas > 0),
      complexidade: 'media',
      prazo: 'normal',
      folga: 15,
      custos: modelo.custos,
      temMensalidade: modelo.horasSuporte > 0,
      horasSuporte: modelo.horasSuporte,
      custosMensais: modelo.custosMensais,
      desconto: 5,
      entrada: 50,
      parcelas: 3,
    };
  }

  globalThis.Dados = { ETAPAS, TIPOS, COMPLEXIDADES, PRAZOS, CONFIG_INICIAL, novoProjeto };
})();
