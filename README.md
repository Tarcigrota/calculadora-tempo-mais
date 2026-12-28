# Calculadora TEMPO+

Quanto cobrar por um site, uma agenda online ou uma automação? Muitos autônomos respondem no chute e descobrem depois que trabalharam sem lucro.

A Calculadora TEMPO+ transforma horas, custos e margem em um preço explicado, com o mínimo para negociar e um texto de proposta pronto para enviar.

![Calculadora aberta no computador, com o preço de uma agenda online](docs/tela-computador.png)

## Como executar

Não precisa instalar nada.

1. No GitHub, clique em **Code** e depois em **Download ZIP**.
2. Extraia a pasta.
3. Dê dois cliques em `index.html`. A calculadora abre no navegador.

Use uma versão recente do Chrome, Edge, Firefox ou Safari. Sem internet ela também funciona, apenas com outra fonte.

## Como usar

1. Escolha o tipo de projeto. As etapas e horas de partida aparecem preenchidas.
2. Ajuste as horas de cada etapa, a complexidade, o prazo e os custos.
3. Abra **Seu valor-hora e margens** e troque os números de exemplo pelos seus.
4. Confira o preço, o piso para negociar, o prazo e a mensalidade.
5. Clique em **Copiar proposta** e envie ao cliente.

<img src="docs/tela-celular.png" alt="Calculadora aberta no celular" width="280">

## Como o preço é calculado

| Passo | Conta |
|---|---|
| 1. Valor-hora | (renda desejada + custos fixos) ÷ horas cobradas por mês |
| 2. Horas com folga | horas das etapas × (1 + folga) |
| 3. Custo total | horas com folga × valor-hora × complexidade × prazo + custos do projeto |
| 4. Piso | custo total ÷ (1 − imposto) |
| 5. Preço | custo total × (1 + lucro) ÷ (1 − imposto) |

O preço e o piso sobem para a próxima dezena. A divisão por (1 − imposto) existe porque o imposto incide sobre o valor cheio da nota.

**Exemplo**, com os números iniciais e uma landing page de 22 horas:

- Valor-hora: (R$ 3.000 + R$ 500) ÷ 100 h = R$ 35
- Horas com folga de 15%: 25,3 h
- Custo total: 25,3 h × R$ 35 × 1,15 (complexidade média) + R$ 60 = R$ 1.078,33
- Piso: **R$ 1.080**
- Preço com 15% de lucro: **R$ 1.250**

## Organização do código

```
index.html         estrutura da página
css/estilo.css     visual
js/dados.js        tipos de projeto, horas de partida e fatores de ajuste
js/calculo.js      regras de preço, sem nenhuma ligação com a tela
js/proposta.js     valores em reais e texto da proposta
js/app.js          campos, botões e resultado na tela
testes/            testes automáticos das regras e da proposta
```

O projeto usa HTML, CSS e JavaScript, sem bibliotecas externas. As regras de preço ficam separadas da tela para poderem ser testadas e alteradas sem mexer no visual.

## Testes

Com o [Node.js](https://nodejs.org) 18 ou mais recente instalado, rode na pasta do projeto:

```bash
npm test
```

Os testes conferem as contas, os campos vazios ou inválidos e o texto da proposta. Um deles protege contra um erro real encontrado durante o desenvolvimento: uma sobra decimal do JavaScript fazia o preço subir R$ 10 em alguns casos.

## Privacidade

Não há cadastro nem servidor. Os números de renda, custos e margens ficam salvos só no navegador de quem usa. Os dados do cliente e do projeto não são salvos e somem ao recarregar a página.

## Limites

- As horas de partida e os percentuais de complexidade e prazo são estimativas. Ajuste ao seu ritmo real.
- O imposto é uma porcentagem única informada por quem usa. A calculadora não substitui a orientação de um contador.
- A calculadora não guarda histórico de orçamentos.

---

**TEMPO+** — Mais tempo para o que importa.
