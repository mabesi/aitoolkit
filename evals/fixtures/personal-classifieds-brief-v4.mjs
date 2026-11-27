import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

const brief = `Aplicativo de classificados geolocalizados por grupos.

Briefing v4 aprovado pelo desenvolvedor:
- Navegação inferior fixa com quatro abas: Meus Grupos, Mapa, Anúncios, Perfil.
- A home começa diretamente no atalho "Meus Grupos". Não insira page head, título, saudação, slogan, texto introdutório ou parágrafo antes dele.
- O atalho "Meus Grupos" abre uma página separada de gerenciamento dos grupos que o usuário criou.
- A seção "Grupos que participo" vem depois do atalho: é a lista de grupos de que o usuário faz parte, usada para acessar os anúncios. Os grupos criados pelo usuário aparecem primeiro, com o selo "Criado por você".
- Criar Grupo e Buscar Grupos ficam logo após a seção "Grupos que participo", como ações no conteúdo. Não substituem as abas.
- A página "Meus Grupos" lista apenas os grupos criados pelo usuário, com nível/raio, participantes, anúncios pendentes e ações de gerenciar/moderar. Ela não mostra o feed de anúncios.
- Mapa: tela de criação e busca de grupos na região visível. Grupos existentes são círculos coloridos por nível. Ao criar, mostrar o círculo do raio na posição atual e um seletor deslizante visível para escolher nível/raio.
- Níveis e raios: 1 = 10 a 100 m; 2 = 100 a 500 m; 3 = 500 m a 1 km; 4 = 1 a 20 km.
- Grupo: anúncios em lista compacta, com título, descrição curta, valor e imagem pequena. Não use cards grandes de anúncio. Permita criar anúncio nos grupos que criou ou de que participa.
- Moderação: badge de papel; controles de banir participante e aprovar/remover anúncio apenas para o criador/moderador. Não escreva textos explicando que só o moderador pode banir.
- Use mapa estilizado em CSS/SVG; não use API externa de mapas nem geolocalização real.

${PERSONAL_WRAPPER}

Entregue \`index.html\`, mobile-first, como um app de classificados centrado em grupos e mapa.`;

export default {
  id: 'personal-classifieds-brief-v4',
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
