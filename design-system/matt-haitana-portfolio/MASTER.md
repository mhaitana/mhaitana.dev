# Design system: mhaitana.dev

How the site looks, and the rules that keep it consistent. The code is the source of truth: colours, type and shared classes live in `app/globals.css`, and components in `components/`. Update this file when they change.

## Brand

A sibling of haitechlabs.com: the same light paper, DM Sans, pill buttons, rounded white cards and engraved illustration, with green where Labs uses blue. The site shares the style only. It doesn't mention or link to Haitech Labs.

- **Audience:** hiring teams. Pages lead to the résumé or to Contact.
- **Mark:** a slanted M with the same lean as the Labs H. `lib/brand.ts` holds the shape, `components/logo-mark.tsx` draws it in the header and footer, and `app/icon.svg` carries a copy.
- **Full stop:** the name and page titles end with a green full stop.
- **Illustration:** an original coastal landscape, drawn in code by `scripts/generate-hero-art.mjs`. Run `npm run brand:art` to redraw it. `public/landscape.webp` holds only the ink, and CSS uses it as a mask, so its colour comes from `--artwork`.
- **Generated files:** after changing the mark, the name or the illustration, run `npm run brand:assets`. It renders the favicon, app icons and `public/og.png` (the image shown when a link is shared).

## Colour

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--background` | `#fcfbf7` | `#10131a` | Page |
| `--card` | `#ffffff` | `#181c25` | Cards |
| `--foreground` | `#12151d` | `#f5f4ef` | Text and the dark button |
| `--muted-foreground` | `#4b5160` | `#a9afbb` | Supporting text |
| `--primary` | `#00783f` | `#5bd394` | Main button, links, labels and data |
| `--primary-hover` | `#005a2f` | `#86e4b2` | Main button on hover |
| `--secondary` | `#e4f4e9` | `#14281f` | The tinted band above the footer |
| `--muted` | `#f1f1ed` | `#242934` | Small tags |
| `--border` | `#dedfdc` | `#2d323d` | Hairlines and card edges |
| `--artwork` | `#00783f` | `#2f8a5c` | The illustration |

- Green is the only accent. `#00783f` has the same lightness as the Labs blue, so the two sites carry equal weight.
- To try another accent, change `--primary`, `--primary-hover`, `--ring`, `--secondary`, `--accent` and `--artwork` in both themes, then the colours in `app/icon.svg` and `scripts/generate-brand-assets.mjs`.
- Text contrast is at least 4.5:1 in every theme. The lowest pair is green on paper, at 5.4:1.
- Colour never carries meaning alone. The timeline hatches casual and reserve roles, and every bar has its value in text.

## Type

DM Sans throughout, with the system monospace for the small green label above a title.

| Class | Size | Used for |
|---|---|---|
| `.display-type` | 45 to 106px | The name on the homepage, nowhere else |
| `.page-title` | 40 to 68px | Each page's `h1` |
| `.section-title` | 30 to 42px | Section `h2` |
| `text-lg` | 18px | Introductions |
| Default | 16px | Body text |
| `text-sm` | 15px | Supporting text |
| `.label` | 14px | Metadata |
| `.eyebrow` | 13px, uppercase, green | The label above an `h1` |

Headings are weight 660 to 670. 13px is the smallest text on the site.

## Layout

- `Container` is 1280px wide at most, with 20, 32 or 48px side gutters.
- `.section-space` gives sections 56 to 90px above and below, with a hairline between them. Every section sits on the page colour.
- `--gap` spaces cards 18 to 28px apart.
- The main links show from 768px. Below that they move into the menu, and Contact stays visible.
- The illustration runs off the right and bottom of the homepage header, and fades out before it reaches the text. Below 720px it sits under the buttons.
- Every page works from 320px wide with no sideways scrolling.

## Components

| Component | What it does |
|---|---|
| `.panel` | The white card: 18px corners (15px on phones) and a hairline edge |
| `PageHeader` | Page name, `h1`, optional introduction and action |
| `SectionHeading` | Section title, optional description and link |
| `CareerTimeline` | Every role on one time axis, built from `lib/data.ts` |
| `ExperienceCard` | One role in full, with its achievements behind a toggle |
| `ProjectCard` | One public repository. The whole card is the link |
| `TechnologyBadge` | A small grey tag |
| `LinkButton`, `Button` | Pills, 44 to 50px tall. Green for the main action, dark for Contact, outline for a second action |
| `.disclosure` | The shared style for every `<details>` toggle |

## Motion

Colour changes take 150 to 200ms, and buttons shrink slightly when pressed. Nothing fades or slides in, so content is visible straight away and without JavaScript. Reduced-motion settings turn the rest off.

## Words

- First person, plain and short, in Australian English.
- Name things the same way everywhere. The link, page label and page title for `/github` all say Projects.
- Only claim what `lib/data.ts` or a public repository supports.

## Avoid

- A second accent colour, gradients, or shadows beyond the soft one on a hovered project card.
- Photos, or artwork copied from Haitech Labs.
- CSS outside a cascade layer. It beats every Tailwind utility, which once turned all the coloured borders grey.
