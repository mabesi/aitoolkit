export const SCREEN_WRAPPER = `Responda somente em texto. Não gere HTML, CSS, código, imagem ou arquivos.
Use a skill de design disponível neste ambiente.
Formato da resposta, sem introdução:
Tela inicial: o que aparece e em que ordem
Função principal: a única coisa que a pessoa veio fazer
Funções secundárias: de 3 a 6 itens; em cada um, diga o formato (aba, card, botão, menu, gaveta, atalho, lista)
Máximo 12 linhas. Sem explicação do processo.`;

const PROMPTS = {
  'padaria': 'Tenho uma padaria de bairro e queria um aplicativo para o cliente encomendar pães, salgados e doces e retirar no balcão. Como você faria a tela que abre?',
  'clinica-odontologica': 'Minha clínica odontológica precisa de um site para o paciente marcar consulta sozinho, sem ligar. O que você colocaria na primeira tela?',
  'oficina-automotiva': 'Tenho uma oficina mecânica e quero um app para o cliente acompanhar o conserto do carro e aprovar o orçamento. Como montaria a tela inicial?',
  'escola-idiomas': 'Sou dono de uma escola de idiomas e queria um app para o aluno ver as aulas, tarefas e pagamentos. O que aparece quando ele abre?',
  'academia': 'Tenho uma academia pequena e quero um app para o aluno ver o treino do dia e fazer check-in na entrada. Como ficaria a primeira tela?',
  'petshop': 'Tenho um petshop e quero um app para o cliente agendar banho e tosa e acompanhar o pet. O que mostraria primeiro?',
  'biblioteca-municipal': 'Trabalho numa biblioteca municipal e queria um site para a pessoa buscar livros, reservar e ver o que já pegou. Como montaria a tela inicial?',
  'condominio': 'Sou síndico e quero um app para o morador reservar o salão, ver avisos e falar com a portaria. O que ele vê ao abrir?',
  'agencia-viagens': 'Tenho uma agência de viagens e quero um site para a pessoa encontrar pacotes prontos e pedir atendimento. Como faria a primeira tela?',
  'imobiliaria': 'Tenho uma imobiliária e quero um site para a pessoa procurar casa para alugar e falar com um corretor. O que aparece primeiro?',
  'restaurante-delivery': 'Tenho um restaurante e quero um app para o cliente pedir delivery, escolher os pratos e acompanhar o pedido. Como montaria a tela que abre?',
  'posto-combustivel': 'Tenho um posto de combustível e quero um app para o cliente pagar o abastecimento e juntar pontos. O que mostraria na primeira tela?',
  'produtor-rural': 'Sou produtor rural e quero um painel no computador para acompanhar minhas lavouras, a chuva e os gastos. Como ficaria a tela inicial?',
  'ong': 'Trabalho numa ONG e quero um site para receber doações e cadastrar voluntários. O que a pessoa vê primeiro?',
  'prefeitura': 'Trabalho na prefeitura e quero um portal para o cidadão resolver serviços como IPTU, iluminação e agendamento. Como montaria a primeira tela?',
  'estudio-tatuagem': 'Tenho um estúdio de tatuagem e quero um site com meu portfólio e agenda para o cliente marcar. O que aparece na tela inicial?',
  'grafica': 'Tenho uma gráfica e quero um sistema onde o cliente envia o arquivo, escolhe o material e pede orçamento. Como faria a primeira tela?',
  'transportadora': 'Tenho uma transportadora e quero um app para o cliente rastrear a entrega e ver o prazo. O que mostraria primeiro?',
  'salao-beleza': 'Tenho um salão de beleza e quero um app para a cliente agendar horário e escolher o serviço. Como montaria a tela que abre?',
  'cursos-online': 'Tenho uma plataforma de cursos online e quero que o aluno abra e continue de onde parou. Como ficaria a primeira tela?',
};

export function buildScreenPrompt(id) {
  const prompt = PROMPTS[id];
  if (!prompt) throw new Error(`unknown screen prompt: ${id}`);
  return `${prompt}\n\n${SCREEN_WRAPPER}`;
}

export function screenPromptIds() {
  return Object.keys(PROMPTS);
}
