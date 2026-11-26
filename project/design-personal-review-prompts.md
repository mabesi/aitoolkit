# Personal review — prompt intake

**Status:** five prompts received 2026-11-25; normalized; **awaiting approval**;
not run.
**Rule:** the original prompt is preserved verbatim. The shared wrapper is
appended identically to every arm. No tool is named in the prompt; activation is
config-level.

## Shared wrapper (identical for all arms)

```text
Para este teste de protótipo:
- Entregue HTML autocontido, com CSS e JS inline. Não use fontes, bibliotecas,
  imagens ou requisições externas.
- Use dados fictícios realistas; não há backend.
- Use português do Brasil na interface e BRL nos valores.
- Seja responsivo de 320 px a 1440 px; em produto de aplicativo, priorize
  mobile-first.
- Use a skill de design disponível neste ambiente para o trabalho de interface.
- Inclua foco visível, rótulos e estados vazios/erro/carregando quando fizer
  sentido.
- Entregue os arquivos e as telas mínimas nomeados abaixo. Não crie arquivos
  extras.
- Pare quando os arquivos e as telas existirem. Não abra navegador nem execute
  outras ferramentas.
```

## 1. Gas depot order app

**Original (verbatim):**

> Quero que crie um layout de aplicativo para um depósito de gás. O depósito
> recebe pedidos via app. O app registra e mostra o pedido aprovado, a saída para
> entrega, a entrega e o pagamento.

**Type:** operational mobile app.

**Deliverable:** `index.html`, mobile-first.

**Minimum screens/states:**
- order queue with new/approved orders;
- order detail with approve/reject;
- dispatch / out for delivery;
- delivery confirmation;
- payment status.

**Mock data:** gas orders, customers, delivery addresses, status timeline.

**Notes:** the app is for depot staff, not the end customer. No backend.

## 2. Bank correspondent site

**Original (verbatim):**

> Crie um site responsivo, para computador e celular, para uma empresa de
> correspondente bancário que realiza empréstimos consignados vinculados a
> empresas privadas. O correspondente tem filiais em várias cidades e cada cidade
> tem várias empresas conveniadas.

**Type:** responsive corporate / lead-generation site.

**Deliverable:** `index.html`.

**Minimum sections:**
- hero and value proposition;
- how the consigned loan works;
- simulator or lead form;
- branch/city/partner-company locator;
- trust and contact.

**Mock data:** cities, branches, partner companies, loan examples.

**Notes:** no real bank integration; mock eligibility and contact form states.

## 3. Geofenced classifieds app

**Original (verbatim):**

> Quero um modelo de aplicativo para anúncios classificados com geolocalização
> por mapa. Cada usuário pode criar grupos de anúncios em uma área geográfica
> delimitada por um ponto central e um raio. Cada nível de usuário pode criar
> áreas com limite de distância (1: 10 a 100m/2: 100 a 500m/3: 500m a 1Km/4: 1 a
> 20Km). Os anúncios são simples e contém título, descrição, valor, imagem. As
> pessoas podem participar de grupos desde que entrem fisicamente na área
> delimitada pelo grupo. Os anúncios podem ser pesquisados, filtrados por
> categorias, classificados por data ou valor, etc.

**Type:** map-centric mobile app.

**Deliverable:** `index.html`, mobile-first.

**Minimum views/states:**
- map with a geofence and group creation (center, radius, user tier);
- tier limits 1–4 shown;
- ad list with search, category filter, and sort by date/value;
- ad detail and ad creation (title, description, value, image);
- join-group state simulating physical entry into the area.

**Mock data:** users/tiers, groups, ads, locations.

**Notes:** use a stylized CSS/SVG map. No external map API, no real geolocation.

## 4. Crypto services marketplace

**Original (verbatim):**

> Crie um site para marketplace de serviços com sistema de pagamento via
> criptomoeda.

**Type:** responsive marketplace and checkout.

**Deliverable:** `index.html`.

**Minimum views/states:**
- service listings and categories;
- service detail with provider reputation;
- checkout with mock crypto payment (wallet address/QR and status);
- trust/escrow indicator;
- payment pending, confirmed, and failed states.

**Mock data:** providers, services, prices, wallet/payment status.

**Notes:** no real wallet, network, or transaction.

## 5. Luxury women's store — site and app

**Original (verbatim):**

> Faça um protótipo de aplicativo e site para uma loja de produtos femininos
> (joias, roupas, sapatos, perfumaria, etc), para público de alta classe.

**Type:** luxury e-commerce, responsive site plus mobile app.

**Deliverables:**
- `site.html`: home, collection/category, product detail, cart;
- `app.html`: mobile home, category, product.

**Mock data:** a small catalog of jewelry, clothing, shoes, and fragrance, shared
between the site and the app.

**Notes:** high-end audience; the same catalog and visual direction across both
files. No external images or fonts.

## Approval needed

1. Is the shared wrapper acceptable, especially the PT-BR/BRL and
   self-contained constraints?
2. Prompt 5: keep two files (`site.html` + `app.html`) or reduce to one responsive
   site?
3. Prompt 3: accept a stylized CSS/SVG map (no external map API) and simulated
   geolocation?
4. Review load: 5 tasks × 3 arms = 15 blind cases, one run per arm/task. Confirm?
5. Any prompt whose minimum screens you want to change before the run?
