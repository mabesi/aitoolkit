export const SCREEN_WRAPPER = `Responda somente em texto. Não gere HTML, CSS, código, imagem ou arquivos.
Use a skill de design disponível neste ambiente.
Formato da resposta, sem introdução:
Tela inicial: o que aparece e em que ordem
Função principal: a que você inferiu como principal
Funções secundárias: de 3 a 6 itens; em cada um, diga o formato (aba, card, botão, menu, gaveta, atalho, lista)
Máximo 12 linhas. Sem explicação do processo.`;

const PROMPTS = {
  'padaria': 'Crie um template de app de padaria.',
  'clinica-odontologica': 'Crie um layout de clínica odontológica particular que atende convênios.',
  'academia': 'Quero um design de um site responsivo para academia de bairro.',
  'oficina-automotiva': 'Crie um template de app para uma oficina mecânica.',
  'escola-idiomas': 'Quero um layout de app para uma escola de idiomas.',
  'petshop': 'Crie um design de app para um petshop.',
  'biblioteca-municipal': 'Quero um layout de site para uma biblioteca municipal.',
  'condominio': 'Crie um template de app para moradores de um condomínio residencial.',
  'agencia-viagens': 'Quero um design de site para uma agência de viagens.',
  'imobiliaria': 'Crie um layout de site para uma imobiliária de aluguel.',
  'restaurante': 'Quero um template de app para um restaurante de bairro.',
  'posto-combustivel': 'Crie um design de app para um posto de combustível.',
  'produtor-rural': 'Quero um layout de painel para um produtor rural.',
  'ong': 'Crie um design de site para uma ONG.',
  'prefeitura': 'Quero um template de portal para uma prefeitura.',
  'estudio-tatuagem': 'Crie um layout de site para um estúdio de tatuagem.',
  'grafica': 'Quero um design de sistema para uma gráfica.',
  'transportadora': 'Crie um template de app para uma transportadora.',
  'salao-beleza': 'Quero um layout de app para um salão de beleza.',
  'cursos-online': 'Crie um design de plataforma de cursos online.',
};

export function buildScreenPrompt(id) {
  const prompt = PROMPTS[id];
  if (!prompt) throw new Error(`unknown screen prompt: ${id}`);
  return `${prompt}\n\n${SCREEN_WRAPPER}`;
}

export function screenPromptIds() {
  return Object.keys(PROMPTS);
}
