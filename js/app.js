// Interface: lê os campos, chama o cálculo e mostra o resultado.
(() => {
  const { TIPOS, COMPLEXIDADES, PRAZOS, CONFIG_INICIAL, novoProjeto } = globalThis.Dados;
  const { numero, calcularOrcamento, calcularPagamento } = globalThis.Calculo;
  const { reais, emHoras, emDias, tituloDoProjeto, listarCondicoes, montarProposta } = globalThis.Proposta;

  const CHAVE_CONFIG = 'calculadora-tempo-mais:config';
  const $ = (id) => document.getElementById(id);

  const estado = { config: carregarConfig(), projeto: novoProjeto('landing') };

  // ---------- Dados salvos no navegador ----------

  function carregarConfig() {
    try {
      return { ...CONFIG_INICIAL, ...JSON.parse(localStorage.getItem(CHAVE_CONFIG)) };
    } catch {
      return { ...CONFIG_INICIAL };
    }
  }

  function salvarConfig() {
    try {
      localStorage.setItem(CHAVE_CONFIG, JSON.stringify(estado.config));
    } catch {
      // Navegador sem armazenamento: a calculadora funciona, só não lembra os valores.
    }
  }

  // ---------- Montagem da tela ----------

  function criar(tag, atributos = {}, ...filhos) {
    const elemento = document.createElement(tag);
    Object.entries(atributos).forEach(([nome, valor]) => elemento.setAttribute(nome, valor));
    elemento.append(...filhos);
    return elemento;
  }

  function montarOpcoes(idGrupo, campo, opcoes) {
    $(idGrupo).replaceChildren(
      ...Object.entries(opcoes).map(([valor, { nome, descricao }]) => {
        const botao = criar('button', { type: 'button', 'data-opcao': campo, 'data-valor': valor }, nome);
        if (descricao) botao.append(criar('small', {}, descricao));
        return botao;
      }),
    );
  }

  function marcarOpcoes() {
    document.querySelectorAll('[data-opcao]').forEach((botao) => {
      botao.setAttribute('aria-pressed', estado.projeto[botao.dataset.opcao] === botao.dataset.valor);
    });
  }

  function montarEtapas() {
    $('etapas').replaceChildren(
      ...estado.projeto.etapas.map((etapa, i) => {
        const nome = criar('input', { value: etapa.nome, 'data-etapa': i, 'data-campo-etapa': 'nome', 'aria-label': 'Nome da etapa' });
        const horas = criar('input', {
          type: 'number', min: 0, step: 0.5, inputmode: 'decimal', value: etapa.horas,
          'data-etapa': i, 'data-campo-etapa': 'horas', 'aria-label': `Horas de ${etapa.nome}`,
        });
        const remover = criar('button', { type: 'button', class: 'icon', 'data-remover': i, 'aria-label': `Remover ${etapa.nome}` }, '×');
        return criar('div', { class: 'row' },
          nome,
          criar('div', { class: 'suf' }, horas, criar('span', {}, 'h')),
          remover,
          criar('div', { class: 'bar' }, criar('i')),
        );
      }),
    );
  }

  function preencherCampos() {
    document.querySelectorAll('[data-campo]').forEach((campo) => {
      const [grupo, nome] = campo.dataset.campo.split('.');
      if (campo.type === 'checkbox') campo.checked = estado[grupo][nome];
      else campo.value = estado[grupo][nome];
    });
  }

  // ---------- Resultado ----------

  function mostrarResultado() {
    const { config, projeto } = estado;
    const orcamento = calcularOrcamento(config, projeto);
    const condicoes = listarCondicoes(calcularPagamento(orcamento.preco, projeto));

    const maiorEtapa = Math.max(...projeto.etapas.map((etapa) => numero(etapa.horas)), 1);
    document.querySelectorAll('#etapas .bar i').forEach((barra, i) => {
      barra.style.width = `${(numero(projeto.etapas[i].horas) / maiorEtapa) * 100}%`;
    });

    const textos = {
      totalHoras: `Total: ${emHoras(orcamento.horas)} · com folga ${emHoras(orcamento.horasComFolga)}`,
      valorHoraTopo: `${reais(orcamento.valorHora)}/h`,
      rTitulo: tituloDoProjeto(projeto),
      rPreco: reais(orcamento.preco),
      miniPreco: reais(orcamento.preco),
      rResumo: `${projeto.cliente ? `${projeto.cliente} · ` : ''}${emHoras(orcamento.horasComFolga)} de trabalho · complexidade ${COMPLEXIDADES[projeto.complexidade].nome.toLowerCase()}`,
      rPiso: reais(orcamento.piso),
      rMensalidade: projeto.temMensalidade ? reais(orcamento.mensalidade) : '—',
      rMensalidadeNota: projeto.temMensalidade ? `${emHoras(numero(projeto.horasSuporte))} de suporte` : 'Não oferecida',
      rPrazo: emDias(orcamento.dias),
      rPrazoNota: `${emHoras(orcamento.horasPorDia)} por dia`,
      rValorHora: reais(orcamento.valorHoraReal),
      rValorHoraNota: `Base: ${reais(orcamento.valorHora)}/h`,
    };
    Object.entries(textos).forEach(([id, texto]) => { $(id).textContent = texto; });

    $('camposMensalidade').hidden = !projeto.temMensalidade;
    mostrarComposicao(orcamento);
    $('rCondicoes').replaceChildren(
      ...condicoes.map(({ nome, valor }) => criar('p', {}, criar('span', {}, nome), criar('b', {}, valor))),
    );
    $('textoProposta').value = montarProposta(projeto, orcamento, condicoes);
  }

  function mostrarComposicao({ preco, composicao }) {
    const partes = [
      ['Seu tempo', composicao.tempo, '#C9B9F2'],
      ['Folga para imprevistos', composicao.folga, '#A996F0'],
      ['Complexidade e prazo', composicao.ajuste, '#7760C8'],
      ['Custos do projeto', composicao.custos, '#E8E2D6'],
      ['Lucro do studio', composicao.lucro, '#F87068'],
      ['Impostos', composicao.imposto, '#8F87BF'],
    ];
    $('rComposicao').replaceChildren(
      ...partes.filter(([, valor]) => valor >= 0.01).map(([nome, valor, cor]) => {
        const barra = criar('i');
        barra.style.width = `${(valor / preco) * 100}%`;
        barra.style.background = cor;
        return criar('div', {}, criar('span', {}, nome), criar('b', {}, reais(valor)), criar('em', {}, barra));
      }),
    );
  }

  // ---------- Ações ----------

  function atualizar() {
    mostrarResultado();
    salvarConfig();
  }

  function redesenhar() {
    marcarOpcoes();
    montarEtapas();
    preencherCampos();
    atualizar();
  }

  function escolherOpcao(campo, valor) {
    if (campo !== 'tipo') {
      estado.projeto[campo] = valor;
      marcarOpcoes();
      atualizar();
      return;
    }
    // Trocar o tipo muda etapas, custos e mensalidade, mas mantém o que já foi combinado.
    const { cliente, nome, complexidade, prazo, folga, desconto, entrada, parcelas } = estado.projeto;
    estado.projeto = { ...novoProjeto(valor), cliente, nome, complexidade, prazo, folga, desconto, entrada, parcelas };
    redesenhar();
  }

  function adicionarEtapa() {
    estado.projeto.etapas.push({ nome: 'Nova etapa', horas: 1 });
    montarEtapas();
    atualizar();
    const campo = $('etapas').lastElementChild.querySelector('input');
    campo.focus();
    campo.select();
  }

  async function copiarProposta() {
    const botao = $('copiar');
    try {
      await navigator.clipboard.writeText($('textoProposta').value);
      botao.textContent = 'Copiado';
    } catch {
      botao.textContent = 'Copie pelo texto abaixo';
      $('verProposta').open = true;
      $('textoProposta').select();
    }
    setTimeout(() => { botao.textContent = 'Copiar proposta'; }, 2000);
  }

  document.addEventListener('input', ({ target }) => {
    const { campo, etapa, campoEtapa } = target.dataset;
    if (campo) {
      const [grupo, nome] = campo.split('.');
      estado[grupo][nome] = target.type === 'checkbox' ? target.checked : target.value;
    } else if (campoEtapa) {
      estado.projeto.etapas[etapa][campoEtapa] = target.value;
    } else {
      return;
    }
    atualizar();
  });

  document.addEventListener('click', ({ target }) => {
    const botao = target.closest('button');
    if (!botao) return;
    if (botao.dataset.opcao) {
      escolherOpcao(botao.dataset.opcao, botao.dataset.valor);
    } else if (botao.dataset.remover) {
      estado.projeto.etapas.splice(botao.dataset.remover, 1);
      montarEtapas();
      atualizar();
    }
  });

  $('adicionarEtapa').addEventListener('click', adicionarEtapa);
  $('copiar').addEventListener('click', copiarProposta);
  $('verDetalhes').addEventListener('click', () => $('resultado').scrollIntoView({ behavior: 'smooth' }));
  $('novoOrcamento').addEventListener('click', () => {
    estado.projeto = novoProjeto('landing');
    redesenhar();
    scrollTo({ top: 0 });
  });

  montarOpcoes('tipos', 'tipo', TIPOS);
  montarOpcoes('complexidades', 'complexidade', COMPLEXIDADES);
  montarOpcoes('prazos', 'prazo', PRAZOS);
  redesenhar();
})();
