# App opening models

Choose the experience that solves the user's job first; choose the visual
language after. Category, intent, architecture, navigation, layout, visual
direction, and design system are separate decisions. A category does not
determine a style, and a style does not determine the architecture.

## Seven layers

1. **Functional category:** what the product lets the user do.
2. **Session intent:** why the user opens it now.
3. **Home architecture:** what appears first.
4. **Navigation:** how the user moves between areas.
5. **Layout:** how elements are distributed.
6. **Visual direction:** personality, color, type, imagery, shape, motion.
7. **Design system:** tokens and components that keep every screen consistent.

## Twelve intents

Use one, or at most two: execute now, consult/monitor, discover/explore,
compare/select, transact, create/edit, organize/plan, communicate, learn,
present/promote, play/experience, navigate/move.

The dominant intent predicts the home better than the industry. A service
company may need a booking flow, not an institutional portal.

## Eight opening models

| Model | First element | Fits | Main risk |
|---|---|---|---|
| Dashboard | Status summary and priority actions | Banking, health, CRM, IoT, admin, productivity | A pile of cards without priority |
| Direct tool / Workspace | The tool, file, or open project | Calculator, scanner, converter, editor | Adding features until a utility becomes a suite |
| Catalog | Search, categories, filters, items | E-commerce, marketplace, library, menu | Images hiding the data needed to choose |
| Feed | Recommended or chronological content | Social, news, community, streaming | Infinite feed hiding specific goals |
| Inbox | Conversations or a work queue | Messaging, email, support, operations | Unclear states and hidden actions |
| Landing | Identity, offer, evidence, CTA | Event, campaign, profile, portfolio, one-off product | Image-heavy page with little practical information |
| Map-first | Map plus search and contextual panel | Mobility, local services, geolocated classifieds | Overlaid controls and map-only dependence |
| Player / immersive | Media and essential controls | Video, music, podcast, audiobook, 3D | Controls hard to find; poor accessibility |

## Ten additional home patterns

| Pattern | First content | Use when |
|---|---|---|
| Agenda-first | Next appointment and calendar | Health, bookings, teams |
| Task-first | Pending tasks and add action | Productivity, field work |
| Search-first | Dominant search and suggestions | Large catalogs and directories |
| Profile-first | Photo, name, bio, links | Personal brand and creator |
| Event-first | Identity, date, venue, CTA, program | Defined event |
| Progress-first | Current step, goal, next action | Education, fitness, habits |
| Project-first | Recent projects and create | Editors and authoring tools |
| Alert-first | Critical alerts and system status | Monitoring, IoT, operations |
| Map + bottom sheet | Map with results panel | Local search and transport |
| Hub | Shortcuts to independent tasks | Portals with low simultaneous use |

## Task versus message

- **Task models** — direct tool, workspace, catalog, feed, inbox, map, dashboard —
  start on the action or content. A page head, slogan, or explanatory paragraph
  before the first control is the default failure.
  - **Single-purpose utility:** one action, no header, no pricing or plans unless
    the brief asks, secondary functions minimal or absent. Scanner opens the
    camera; converter opens “load image”. A tool noun (compress, scan, convert,
    calculate) defaults here unless the brief says product or service.
  - **Multi-function task:** main action first, but a header with logo, name,
    menu, settings, or help is allowed; secondary functions stay subordinate.
- **Message models** — landing, campaign, event, institutional page — start on the
  message. The headline, slogan, explanation, story, and call to action are the
  product; removing them would remove the content.

A family-health awareness campaign is a message model: text-heavy is correct. A
PDF converter is a task model: the tool comes first. A commercial site can combine
both: a landing entry and a catalog once the user starts shopping.

## Category catalog

Categories are context, not templates. A product can have one primary category
and up to two secondary ones.

### A. Commercial, transactional, and services

| Category | Usual opening |
|---|---|
| A1 Institutional / company | Hub or dashboard |
| A2 E-commerce / store | Catalog |
| A3 Marketplace / supplier directory | Catalog + search |
| A4 On-demand service / booking | Form, map, or schedule |
| A5 Bank / wallet / payments | Dashboard |
| A6 Investments / brokerage / trading | Dashboard |
| A7 Subscription / club / loyalty | Dashboard or catalog |
| A8 Restaurant / delivery | Catalog |
| A9 Travel / lodging / airline | Search + catalog |
| A10 Real estate / vehicles / classifieds | Catalog + map |
| A11 CRM / sales / B2B relationship | Dashboard |

### B. Utilities, productivity, and tools

| Category | Usual opening |
|---|---|
| B1 Single-function utility | Direct tool |
| B2 Scanner / OCR / PDF / documents | Workspace or direct tool |
| B3 Converter / file processing | Direct tool or workspace |
| B4 Creative editor (image, video, audio, design) | Workspace |
| B5 Personal productivity / notes / tasks | Task-first or dashboard |
| B6 Project management / collaboration | Board, list, or dashboard |
| B7 Admin / ERP / BI / analytics | Dashboard |
| B8 Calendar / agenda / personal booking | Agenda |
| B9 Clinical health / patients | Agenda or dashboard |
| B10 Fitness / personal health | Dashboard |
| B11 Meditation / sleep / wellness | Player or feed |
| B12 Maps / navigation / mobility | Map-first |
| B13 Smart home / IoT | Dashboard |
| B14 Communication / email / inbox | Inbox |

### C. Content, community, presence, and entertainment

| Category | Usual opening |
|---|---|
| C1 Social network / content sharing | Feed |
| C2 Forum / community / professional network | Feed |
| C3 News / information portal | Feed or editorial |
| C4 Video streaming / films / series | Player or feed |
| C5 Music / podcasts / audio | Player or feed |
| C6 Reading / library / digital publishing | Catalog or library |
| C7 Education / courses / e-learning | Progress or catalog |
| C8 Events / conferences / festivals | Landing or event hub |
| C9 Personal profile / portfolio / personal brand | Landing or profile |
| C10 Campaign / cause / nonprofit | Landing |
| C11 Government / public services / civic utility | Hub or catalog |
| C12 Games | Menu + play/continue |
| C13 Children's education / entertainment | Playful activity |
| C14 Sports / teams / fan community | Dashboard or feed |
| C15 Local tourism / guides / place discovery | Map or catalog |

## Navigation patterns

| Pattern | Use for | Avoid |
|---|---|---|
| Bottom navigation | 3–5 frequent global destinations on mobile | Momentary actions or many unequal items |
| Top bar / tabs | Related views in the same context | Replacing global navigation |
| Sidebar / drawer | Many areas, desktop/tablet hierarchy | Hiding the most-used destination on mobile |
| Hub | Independent tasks chosen one per session | Deep hierarchies with frequent switching |
| Contextual navigation | Actions attached to an item: menu, toolbar, sheet | Gestures as the only discovery path |
| Stepper / wizard | Checkout, booking, complex setup | Splitting a simple task into artificial steps |
| Search as navigation | Large catalogs, files, services, knowledge | Search without filters, suggestions, or empty state |

Principles: distinguish global destinations from contextual actions; use
predictable labels; keep position and behavior consistent; show current location;
preserve context on back; do not hide essential functions behind gestures.
Mobile favors bottom navigation and vertical hierarchy; desktop can use sidebar,
tables, and simultaneous panels. Responsive is re-architecture, not stretching.

## Output template

1. **Product class:** primary category, up to two secondary, dominant intent,
   frequency, density.
2. **Experience:** opening model, above-the-fold content, main action, secondary
   actions, states.
3. **Navigation:** primary pattern, 3–5 destinations, secondary navigation, why.
4. **Visual direction:** style, personality, palette roles, type, shapes,
   imagery, theme, density.
5. **Alternatives:** up to two with a real trade-off, not a recolored copy.
6. **Execution summary:** one sentence combining home, navigation, identity, and
   primary task.

## Decision rules

- The task beats the industry: a company that needs conversion gets a tool, not a
  portal.
- Frequency changes the home: recurring use favors dashboard, history, and
  personalization; one-off use favors landing, guided flow, or a simple hub.
- Density changes the layout: many attributes need list/table; visual discovery
  needs grid; authoring needs canvas.
- Device changes navigation, not just size.
- Trust changes language: finance, health, and government need clarity, explicit
  states, and transparency.
- Conversion needs hierarchy: one clear CTA, without hiding decision information.
- Aesthetics follow content: large imagery fits tourism, portfolio, and visual
  retail; not a converter or an operations dashboard.
- Do not prescribe functions the user did not ask for; mark suggestions as
  optional.
- Do not treat categories as stereotypes: no neon because it is Web3, no blue
  because it is corporate, no pastel because it is health.

## Anti-patterns

- Generic home with logo, banner, and shortcuts unrelated to the priority task.
- Bottom navigation with too many items or mixed hierarchy levels.
- Hamburger hiding essential functions.
- Cards, shadows, gradients, and borders on everything.
- Palette chosen by taste without semantic roles and contrast.
- Many fonts, radii, icon styles, and component shapes mixed.
- Icon-only actions for non-universal functions.
- Several equally strong CTAs.
- Promotional banner occupying the most frequent task.
- Dashboard metrics without unit, period, legend, or priority.
- Map/editor panel that covers the context it is meant to support. Keep the map
  visible or make the panel smaller/movable when visibility matters; a full-screen
  map can be correct. Do not impose one map layout across apps.
- Primary task hidden below secondary functions or explanatory copy.
- Long form without grouping, progress, validation, or data preservation.
- Dark/neon because it looks technical, without context.
- Glassmorphism or neumorphism with insufficient contrast or boundaries.
- Mobile layout simply stretched to desktop.
- Gesture, animation, or color as the only interaction/information channel.

## Incomplete brief

1. Infer the most functional style from audience, purpose, content, and trust.
2. Present one recommendation and at most two genuinely different alternatives.
3. State assumptions.
4. Ask one objective question only if a decision is blocked.
5. Do not invent a logo, official color, persona, or content; use placeholders or
   label them as suggestions.

When the user asks for creative freedom, propose an authored direction and
justify how it supports the product.
