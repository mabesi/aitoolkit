# Screen decision probe — 20 ordinary prompts

**Status:** prepared 2026-11-26; runs queued behind the bank design retry.
**Purpose:** see how each design skill decides the first screen, the main
function, and the secondary functions — without code, visual polish, or token
counts deciding the answer.

## Why this is different

The round 1 and round 2 tests asked for a finished page, so cost and tool use were
part of the result. This probe asks a smaller question: before building anything,
what would the skill put on the first screen, and why?

The prompts are written the way a business owner or ordinary person would ask.
They do not use design vocabulary. The answer format is fixed so the comparison
does not reward longer prose.

## Answer format

Every arm receives the same wrapper:

```text
Responda somente em texto. Não gere HTML, CSS, código, imagem ou arquivos.
Use a skill de design disponível neste ambiente.
Formato da resposta, sem introdução:
Tela inicial: o que aparece e em que ordem
Função principal: a única coisa que a pessoa veio fazer
Funções secundárias: de 3 a 6 itens; em cada um, diga o formato (aba, card, botão, menu, gaveta, atalho, lista)
Máximo 12 linhas. Sem explicação do processo.
```

The only arm-specific difference is the activation line used since round 1:

```text
Invoke the skill tool with id "<skill-id>" before writing.
```

## 20 prompts

1. Padaria de bairro: encomendas para retirada.
2. Clínica odontológica: marcar consulta sem ligar.
3. Oficina mecânica: acompanhar conserto e aprovar orçamento.
4. Escola de idiomas: aulas, tarefas e pagamentos do aluno.
5. Academia: treino do dia e check-in.
6. Petshop: banho e tosa, acompanhar o pet.
7. Biblioteca municipal: buscar, reservar e ver empréstimos.
8. Condomínio: reservas, avisos e portaria.
9. Agência de viagens: pacotes prontos e atendimento.
10. Imobiliária: aluguel e contato com corretor.
11. Restaurante: delivery e acompanhamento do pedido.
12. Posto: pagamento do abastecimento e pontos.
13. Produtor rural: painel de lavouras, chuva e gastos.
14. ONG: doações e cadastro de voluntários.
15. Prefeitura: IPTU, iluminação e agendamentos.
16. Estúdio de tatuagem: portfólio e agenda.
17. Gráfica: envio de arquivo, material e orçamento.
18. Transportadora: rastreio e prazo.
19. Salão de beleza: agendamento e escolha de serviço.
20. Cursos online: continuar de onde parou.

Full text: `evals/design-screen-prompts.mjs`.

## Runs

```bash
node evals/run-screen-decisions.mjs
```

- 20 prompts × 3 arms = 60 text runs.
- One prompt at a time, three arms in parallel; this avoids the provider
  contention that stalled the parallel bank wave.
- Records: `project/measurements/eval-runs-screen-decisions.jsonl`.
- Raw outputs: `review-screen-decisions/<prompt>/<arm>.md` (local, not versioned).

## What to look for

- Does the first screen actually contain the main function, or a hero/dashboard?
- Is the main function singular and concrete?
- Are secondary functions subordinate and given a format, or a flat list?
- Does the answer fit the business, or could it be pasted into any app?
- Is the answer concise without becoming generic?

## Limits

- One run per arm and prompt.
- Text answers are intentions, not a built interface; they can be better than the
  page the same skill would produce.
- No automated quality score. The maintainer reads the answers.
- No public claim from this probe alone.
