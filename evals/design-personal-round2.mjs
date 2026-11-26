export const ROUND2_WRAPPER = `Para este teste de protótipo:
- Entregue HTML autocontido, com CSS e JS inline. Não use fontes, bibliotecas, imagens ou requisições externas.
- Use dados fictícios realistas; não há backend.
- Use português do Brasil na interface e BRL nos valores.
- Seja responsivo de 320 px a 1440 px; em produto de aplicativo, priorize mobile-first.
- Use a skill de design disponível neste ambiente para o trabalho de interface.
- Inclua foco visível, rótulos e estados vazios/erro/carregando quando fizer sentido.
- Entregue os arquivos e as telas mínimas nomeados abaixo. Não crie arquivos extras.
- Pare quando os arquivos e as telas existirem. Não abra navegador nem execute outras ferramentas.`;

// The brief is the interview output. It is identical for every arm; only the
// arm's skill activation line differs.
const ROUND2 = {
  'personal-gas-depot-r2': {
    brief: `Aplicativo operacional de um depósito de gás (botijões), usado pela equipe do depósito, não pelo cliente final.

Objetivo do usuário: ao abrir o app, o operador vê a fila de pedidos e resolve o próximo pedido — aprovar ou recusar, liberar para entrega, confirmar a entrega e acompanhar o pagamento.

Primeira tela: a fila de pedidos, mobile-first. Cada pedido mostra cliente, bairro ou endereço, item e quantidade, total, horário e status. A fila tem filtros por status: novos, aprovados, em rota, entregues e recusados. O filtro precisa funcionar a 320 px: pode quebrar em linhas ou rolar horizontalmente, mas a affordance deve ser visível e nenhum rótulo pode ser cortado.

Ações secundárias: busca por cliente ou bairro, contagem por status e atualização da fila. Não abra com hero, texto institucional ou KPIs decorativos; a fila é o conteúdo principal.

Tom: utilitário, direto, alta legibilidade, densidade controlada. Sem aparência de landing page.`,
    screens: [
      'fila de pedidos com filtros por status e busca',
      'detalhe do pedido com aprovar ou recusar',
      'liberação para entrega',
      'confirmação da entrega',
      'status do pagamento',
    ],
  },
  'personal-bank-site-r2': {
    brief: `Site responsivo de um correspondente bancário que oferece empréstimo consignado a funcionários de empresas privadas conveniadas. O correspondente tem filiais em várias cidades, e cada cidade tem várias empresas conveniadas.

Objetivo do usuário: ao abrir o site, simular um empréstimo consignado e ver uma parcela plausível, para então iniciar o contato.

Primeira tela: o simulador em destaque, com renda, valor desejado ou parcela, prazo e o resultado imediato. O resultado mostra parcela estimada, total e uma chamada clara para continuar. Em desktop e em 320 px, os campos e o botão de simular devem estar visíveis e utilizáveis sem hero institucional ocupando a primeira dobra.

Ações secundárias: empréstimos ou contratos existentes, filiais por cidade, empresas conveniadas, explicação de como funciona e sinais de confiança. Elas ficam visíveis, mas subordinadas ao simulador.

Tom: confiável, claro e financeiro; não use estética de startup, luxo ou banco digital genérico.`,
    screens: [
      'simulador com resultado imediato',
      'como funciona o consignado',
      'empréstimos ou contratos existentes',
      'filiais, cidades e empresas conveniadas',
      'confiança e contato',
    ],
  },
};

export function buildRound2Prompt(id) {
  const prompt = ROUND2[id];
  if (!prompt) throw new Error(`unknown round 2 prompt: ${id}`);
  const screens = prompt.screens.map((screen) => `- ${screen}`).join('\n');
  return `${prompt.brief}\n\n${ROUND2_WRAPPER}\n\nEntregue \`index.html\`, uma única página responsiva.\n\nTelas mínimas:\n${screens}\n`;
}

export function round2PromptIds() {
  return Object.keys(ROUND2);
}
