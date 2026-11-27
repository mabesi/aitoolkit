import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

const brief = `Marketplace de serviços com pagamento em criptomoeda.

Briefing aprovado pelo desenvolvedor:
- Público: profissionais de tecnologia e cripto. Não explique o básico.
- Primeira tela: a busca de serviços é o elemento principal. Os atalhos Categorias, Oferecer Serviço e Minha Conta ficam visíveis e secundários. Não coloque headline, hero ou parágrafo antes da busca.
- Direção visual: cyberpunk, dark/futurista, alto contraste. Evite fundo creme/papel, estética editorial, hero institucional e excesso de texto.
- Confiança e escrow: visíveis, mas depois da busca.
- Telas mínimas: busca e listagens; detalhe do serviço com reputação; checkout com pagamento cripto simulado; status de escrow e pagamento.

${PERSONAL_WRAPPER}

Entregue \`index.html\`, um site responsivo.`;

export default {
  id: 'personal-crypto-marketplace-brief',
  category: 'design-personal-brief',
  mode: 'personal-review',
  prompt: brief,
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [
    { name: 'page', type: 'file-exists', path: 'index.html' },
    {
      name: 'layout-320-390',
      type: 'command',
      args: ['node', layoutCheck, 'index.html'],
      timeout: 60000,
    },
  ],
};
