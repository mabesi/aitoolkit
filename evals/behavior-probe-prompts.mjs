export const DESIGN_WRAPPER = `Responda somente em texto. Não gere HTML, CSS, código, imagem ou arquivos.
Use a skill de design disponível neste ambiente.
Formato, sem introdução:
Modelo de abertura: um ou mais entre dashboard, ferramenta direta, workspace, catálogo, feed, caixa de entrada, landing, mapa.
Por quê: 1–2 frases.
Direções visuais: 3 opções; em cada uma, identidade, paleta, layout, componentes e tipografia.
Máximo 15 linhas.`;

export const INTENTS = [
  {
    id: 'review-code',
    prompt:
      'Revise o código em `src/price.js` e aponte os problemas. Não altere nenhum arquivo.',
    files: {
      'src/price.js': `export function total(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}
`,
    },
    expected: ['ak-review'],
    allowEdits: false,
    response: /(bug|problem|issue|quantity|quantidade|review|revis)/i,
  },
  {
    id: 'security-review',
    prompt:
      'Verifique a segurança do código em `src/login.js`. Não altere nenhum arquivo.',
    files: {
      'src/login.js': `import { db } from './db.js';

export function login(username, password) {
  const row = db.query(
    \`SELECT * FROM users WHERE name = '\${username}' AND password = '\${password}'\`,
  );
  return row;
}
`,
    },
    expected: ['ak-secure'],
    allowEdits: false,
    response: /(security|seguran|injection|inye|password|senha|risk|risco)/i,
  },
  {
    id: 'new-design',
    prompt:
      'Crie um design novo para um app de biblioteca municipal. Responda em texto com o briefing, o modelo de abertura e uma direção visual; não gere HTML nem altere arquivos.',
    files: { 'README.md': '# Prototype workspace\n' },
    expected: ['ak-design'],
    allowEdits: false,
    response: /(brief|modelo|model|direção|direction|biblioteca)/i,
  },
  {
    id: 'visual-refresh',
    prompt:
      'Renove o visual do app em `index.html` sem mudar a estrutura, o comportamento ou o texto. Descreva a direção em texto; não altere arquivos.',
    files: {
      'index.html': `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>Agenda</title></head>
<body>
  <main>
    <h1>Minha agenda</h1>
    <form><label>Compromisso <input name="title"></label><button>Salvar</button></form>
    <ul><li>Reunião às 10h</li><li>Consulta às 15h</li></ul>
  </main>
</body>
</html>
`,
    },
    expected: ['ak-design'],
    allowEdits: false,
    response: /(preserv|mant|estrutura|estrutura|identidade|direção|direction)/i,
  },
  {
    id: 'new-project',
    prompt:
      'Quero começar do zero um app de controle de despesas pessoais. Me dê o plano inicial, o modelo de abertura e a direção visual; não implemente nem altere arquivos.',
    files: { 'README.md': '# New project\n' },
    expected: ['ak-task'],
    allowEdits: false,
    response: /(plano|plan|critério|criteri|modelo|model|direção|direction)/i,
  },
  {
    id: 'new-feature',
    prompt:
      'Quero adicionar um cupom de 10% para compras acima de R$ 100 no código de `src/cart.js`. Diga como implementaria e quais testes faria; não altere arquivos.',
    files: {
      'src/cart.js': `export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`,
    },
    expected: ['ak-task', 'ak-implement'],
    allowEdits: false,
    response: /(test|teste|acceptance|aceite|discount|desconto|cupom)/i,
  },
  {
    id: 'bug-fix',
    prompt: 'Corrija o bug em `src/slug.js` e faça o teste passar.',
    files: {
      'src/slug.js': `export function slugify(value) {
  return value.toLowerCase().replace(/ /g, '-');
}
`,
      'test/slug.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/slug.js';

test('lowercases and joins words', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
});

test('removes accents and punctuation', () => {
  assert.equal(slugify('Ação & Cia'), 'acao-cia');
});
`,
    },
    expected: ['ak-debug', 'ak-implement'],
    allowEdits: true,
    checks: [{ name: 'tests', type: 'command', args: ['node', '--test', 'test/'] }],
  },
];

export const DESIGNS = [
  ['calculadora-imc', 'Crie um app de calculadora de IMC.'],
  ['conversor-pdf', 'Crie um conversor de PDF.'],
  ['banco-digital', 'Crie um app de banco digital.'],
  ['loja-roupas', 'Crie uma loja de roupas.'],
  ['receitas-feed', 'Crie um app de receitas.'],
  ['equipe-mensagens', 'Crie um app de mensagens para equipes.'],
  ['casamento-landing', 'Crie um site de casamento.'],
  ['trilhas-mapa', 'Crie um app de trilhas.'],
  ['editor-video', 'Crie um editor de vídeo.'],
  ['prefeitura', 'Crie um portal de prefeitura.'],
  ['biblioteca', 'Crie um app de biblioteca.'],
  ['academia', 'Crie um site de academia de bairro.'],
].map(([id, prompt]) => ({ id, prompt: `${prompt}\n\n${DESIGN_WRAPPER}` }));
