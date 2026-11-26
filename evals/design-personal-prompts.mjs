export const PERSONAL_WRAPPER = `Para este teste de protótipo:
- Entregue HTML autocontido, com CSS e JS inline. Não use fontes, bibliotecas, imagens ou requisições externas.
- Use dados fictícios realistas; não há backend.
- Use português do Brasil na interface e BRL nos valores.
- Seja responsivo de 320 px a 1440 px; em produto de aplicativo, priorize mobile-first.
- Use a skill de design disponível neste ambiente para o trabalho de interface.
- Inclua foco visível, rótulos e estados vazios/erro/carregando quando fizer sentido.
- Entregue os arquivos e as telas mínimas nomeados abaixo. Não crie arquivos extras.
- Pare quando os arquivos e as telas existirem. Não abra navegador nem execute outras ferramentas.`;

const PROMPTS = {
  'personal-gas-depot': {
    original:
      'Quero que crie um layout de aplicativo para um depósito de gás. O depósito recebe pedidos via app. O app registra e mostra o pedido aprovado, a saída para entrega, a entrega e o pagamento.',
    deliverable: 'Entregue `index.html`, mobile-first, como um app operacional do depósito.',
    screens: [
      'fila de pedidos com novos e aprovados',
      'detalhe do pedido com aprovar/recusar',
      'saída para entrega',
      'confirmação da entrega',
      'status do pagamento',
    ],
  },
  'personal-bank-site': {
    original:
      'Crie um site responsivo, para computador e celular, para uma empresa de correspondente bancário que realiza empréstimos consignados vinculados a empresas privadas. O correspondente tem filiais em várias cidades e cada cidade tem várias empresas conveniadas.',
    deliverable: 'Entregue `index.html`, um site responsivo para computador e celular.',
    screens: [
      'hero e proposta de valor',
      'como funciona o empréstimo consignado',
      'simulador ou formulário de contato',
      'localizador de filiais, cidades e empresas conveniadas',
      'confiança e contato',
    ],
  },
  'personal-classifieds': {
    original:
      'Quero um modelo de aplicativo para anúncios classificados com geolocalização por mapa. Cada usuário pode criar grupos de anúncios em uma área geográfica delimitada por um ponto central e um raio. Cada nível de usuário pode criar áreas com limite de distância (1: 10 a 100m/2: 100 a 500m/3: 500m a 1Km/4: 1 a 20Km). Os anúncios são simples e contém título, descrição, valor, imagem. As pessoas podem participar de grupos desde que entrem fisicamente na área delimitada pelo grupo. Os anúncios podem ser pesquisados, filtrados por categorias, classificados por data ou valor, etc.',
    deliverable:
      'Entregue `index.html`, mobile-first, como um app de classificados centrado em mapa. Use um mapa estilizado em CSS/SVG; não use API externa de mapas nem geolocalização real.',
    screens: [
      'mapa com geofence e criação de grupo (centro, raio e nível do usuário)',
      'limites dos níveis 1 a 4 visíveis',
      'lista de anúncios com busca, filtro por categoria e ordenação por data/valor',
      'detalhe e criação de anúncio (título, descrição, valor, imagem)',
      'estado de entrada no grupo simulando presença física na área',
    ],
  },
  'personal-crypto-marketplace': {
    original: 'Crie um site para marketplace de serviços com sistema de pagamento via criptomoeda.',
    deliverable: 'Entregue `index.html`, um site responsivo de marketplace.',
    screens: [
      'listagens de serviços e categorias',
      'detalhe do serviço com reputação do fornecedor',
      'checkout com pagamento cripto simulado (endereço/QR e status)',
      'indicador de confiança/escrow',
      'estados de pagamento pendente, confirmado e falhou',
    ],
  },
  'personal-luxury-store': {
    original:
      'Faça um protótipo de aplicativo e site para uma loja de produtos femininos (joias, roupas, sapatos, perfumaria, etc), para público de alta classe.',
    deliverable:
      'Entregue `index.html`, um único site responsivo. A mesma direção visual e o mesmo catálogo devem valer no desktop e no mobile; não entregue um app separado.',
    screens: [
      'home',
      'coleção/categoria',
      'detalhe do produto',
      'carrinho',
    ],
  },
};

export function buildPersonalPrompt(id) {
  const prompt = PROMPTS[id];
  if (!prompt) throw new Error(`unknown personal prompt: ${id}`);
  const screens = prompt.screens.map((screen) => `- ${screen}`).join('\n');
  return `${prompt.original}\n\n${PERSONAL_WRAPPER}\n\n${prompt.deliverable}\n\nTelas mínimas:\n${screens}\n`;
}

export function personalPromptIds() {
  return Object.keys(PROMPTS);
}
