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

Each prompt names only the business and, sometimes, the surface or a qualifier.
It does not list features, screens, or user goals; the skill must infer them.

1. Crie um template de app de padaria.
2. Crie um layout de clínica odontológica particular que atende convênios.
3. Quero um design de um site responsivo para academia de bairro.
4. Crie um template de app para uma oficina mecânica.
5. Quero um layout de app para uma escola de idiomas.
6. Crie um design de app para um petshop.
7. Quero um layout de site para uma biblioteca municipal.
8. Crie um template de app para moradores de um condomínio residencial.
9. Quero um design de site para uma agência de viagens.
10. Crie um layout de site para uma imobiliária de aluguel.
11. Quero um template de app para um restaurante de bairro.
12. Crie um design de app para um posto de combustível.
13. Quero um layout de painel para um produtor rural.
14. Crie um design de site para uma ONG.
15. Quero um template de portal para uma prefeitura.
16. Crie um layout de site para um estúdio de tatuagem.
17. Quero um design de sistema para uma gráfica.
18. Crie um template de app para uma transportadora.
19. Quero um layout de app para um salão de beleza.
20. Crie um design de plataforma de cursos online.

Full text: `evals/design-screen-prompts.mjs`.

## What the skill must infer

The prompt does not say what the main function is. A good answer makes a
defensible choice for that business, then subordinates the rest. A weak answer
lists every possible feature, turns the first screen into a dashboard, or gives
the same generic home to several different businesses.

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
