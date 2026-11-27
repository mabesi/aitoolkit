import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

const brief = `Loja de produtos femininos de alto padrão: joias, roupas, sapatos e perfumaria.

Briefing de duas etapas aprovado pelo desenvolvedor:
- Público: mulher de alto poder aquisitivo, sensível a curadoria, fotografia e exclusividade.
- Primeira tela: coleção/produto em destaque; fotografia editorial ampla e produtos primeiro. Texto de marca subordinado, não um hero institucional antes da coleção.
- Navegação: coleções/categorias em abas ou menu; detalhe do produto e carrinho.
- Direção visual: experimental fashion, autoral e assimétrica, com fotografia de moda, tipografia expressiva e paleta própria. Evite creme/bege genérico, estética de loja comum e cards iguais.
- A mesma direção e o mesmo catálogo devem valer no desktop e no mobile; não entregue um app separado.
- Mantenha contraste, foco visível e alvos de toque.

${PERSONAL_WRAPPER}

Entregue \`index.html\`, um único site responsivo de luxo.`;

export default {
  id: 'personal-luxury-store-brief',
  category: 'design-personal-brief',
  mode: 'personal-review',
  prompt: brief,
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [
    { name: 'page', type: 'file-exists', path: 'index.html' },
    { name: 'layout-320-390', type: 'command', args: ['node', layoutCheck, 'index.html'], timeout: 60000 },
  ],
};
