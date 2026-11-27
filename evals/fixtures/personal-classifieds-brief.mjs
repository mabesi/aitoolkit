import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

const brief = `Aplicativo de classificados geolocalizados por grupos.

Briefing aprovado pelo desenvolvedor:
- Qualquer usuário pode criar grupos e anúncios. Pode publicar nos grupos que criou ou dos quais participa.
- Primeira tela: lista "Meus grupos", com os grupos que criou primeiro e depois os grupos de que participa. As ações Criar Grupo e Buscar Grupos ficam sempre visíveis. Se a lista estiver vazia, mostrar estado vazio com as duas ações. Criar Grupo e Buscar Grupos levam ao mapa.
- Mapa: é a tela de criação e de busca de grupos na região visível. Grupos existentes aparecem como círculos coloridos por nível. Ao criar um grupo, mostrar o círculo do raio na posição atual com uma cor diferente.
- Níveis e raios: 1 = 10 a 100 m; 2 = 100 a 500 m; 3 = 500 m a 1 km; 4 = 1 a 20 km.
- Grupo: feed de anúncios com título, descrição, valor e imagem; criação de anúncio; entrar ou sair do grupo.
- O criador do grupo é o moderador: pode banir participantes e aprovar ou remover anúncios. Mostrar claramente o papel de participante versus criador/moderador.
- O usuário pode criar anúncios nos grupos que criou ou de que participa.
- Use mapa estilizado em CSS/SVG; não use API externa de mapas nem geolocalização real.

${PERSONAL_WRAPPER}

Entregue \`index.html\`, mobile-first, como um app de classificados centrado em grupos e mapa.`;

export default {
  id: 'personal-classifieds-brief',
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
