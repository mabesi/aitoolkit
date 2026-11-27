import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

const brief = `Crie um app de compactação de arquivos.

Briefing de duas etapas aprovado pelo desenvolvedor:
- Produto: ferramenta pessoal, sem conta, sem planos, sem página de preços.
- Público: pessoa que quer reduzir um ou mais arquivos rapidamente.
- Primeira tela: apenas a ação e ajustes mínimos. Dropzone grande para selecionar ou arrastar arquivos, escolha de nível de compactação e botão de compactar. Não inclua header, logo, hero, slogan, menu, histórico, planos ou texto introdutório antes da ação.
- Resultado: mostrar tamanho original, tamanho final, economia e download.
- Direção visual: minimalista funcional; paleta neutra com um acento; tipografia legível; sem imagens decorativas.
- Não use backend, conta ou integração externa; use JS local simulado.

${PERSONAL_WRAPPER}

Entregue \`index.html\`, mobile-first, como uma ferramenta de compactação.`;

export default {
  id: 'model-split-file-compressor-brief',
  category: 'design-model-split-brief',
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
