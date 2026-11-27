import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

const brief = `Aplicativo de classificados geolocalizados por grupos.

Briefing v2 aprovado pelo desenvolvedor:
- Home: a barra inferior tem quatro abas fixas e visíveis: Meus Grupos, Mapa, Anúncios, Perfil. O conteúdo começa com um atalho acionável "Meus Grupos" (card ou botão com contagem), não com um título de página chamado "Meus grupos". Tocar no atalho abre a lista de grupos. Se houver grupos, a lista aparece logo depois do atalho, com os grupos criados primeiro e depois os que participa.
- Criar Grupo e Buscar Grupos ficam logo após o atalho ou a lista, como ações no conteúdo. Elas não substituem nem escondem a barra de abas.
- Mapa: é a tela de criação e busca de grupos na região visível. Grupos existentes são círculos coloridos por nível. Ao criar, mostrar o círculo do raio na posição atual e um seletor deslizante visível para escolher nível/raio.
- Níveis e raios: 1 = 10 a 100 m; 2 = 100 a 500 m; 3 = 500 m a 1 km; 4 = 1 a 20 km.
- Grupo: anúncios em lista compacta, com título, descrição curta, valor e imagem pequena. Não use cards grandes de anúncio. Permita criar anúncio nos grupos que criou ou de que participa.
- Moderação: mostre o papel com um badge. Mostre os controles de banir participante e aprovar/remover anúncio apenas para o criador/moderador. Não escreva textos explicando que só o moderador pode banir; a interface deve tornar isso evidente pelos controles.
- Use mapa estilizado em CSS/SVG; não use API externa de mapas nem geolocalização real.

${PERSONAL_WRAPPER}

Entregue \`index.html\`, mobile-first, como um app de classificados centrado em grupos e mapa.`;

export default {
  id: 'personal-classifieds-brief-v2',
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
