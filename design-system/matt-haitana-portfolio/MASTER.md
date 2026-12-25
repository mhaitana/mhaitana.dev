# Design system: mhaitana.dev

How the site looks, and the rules that keep it consistent. The code is the source of truth: colours, type and shared classes live in `app/globals.css`, and components in `components/`. Update this file when they change.

## Brand

Warm paper, ink and one cobalt accent. Square corners, hairline rules and large Archivo headings.

- **Audience:** hiring teams. Pages lead to the résumé or to Contact.
- **Mark:** the MH monogram, where the M and H share a stem. `lib/brand.ts` holds the shape, `components/logo-mark.tsx` draws it in the header, and `app/icon.svg` carries a copy.
- **Generated files:** after changing the mark or the name lockup, run `npm run brand:assets`. It renders the favicon, app icons and `public/og.png` (the image shown when a link is shared).

## Colour

| Token | Light | Dark | Dark band | Used for |
|---|---|---|---|---|
| `--background` | `#f6f4ee` | `#101112` | `#111214` | Page |
| `--card` | `#fbfaf6` | `#151719` | `#1a1c1f` | Cards and every second section |
| `--foreground` | `#111214` | `#f2f0e9` | `#f6f4ee` | Text |
| `--muted-foreground` | `#5c5d61` | `#a6a6a3` | `#b3b1aa` | Supporting text |
| `--primary` | `#2558e6` | `#7595ff` | `#91aaff` | Main button, links, labels and data |
| `--border` | `#d4d0c7` | `#323438` | `#35373c` | Hairlines |

The dark band is `.inverse-surface`: the homepage timeline and the footer. It redefines the tokens, so anything inside it works without special cases. In dark mode its background drops to `#0a0b0c`.

- Cobalt is the only accent. Use one filled cobalt button per view, and an outline button for the second action.
- Text contrast is at least 4.5:1 in every theme. The lowest pair is cobalt on paper, at 5.3:1.
- Colour never carries meaning alone. The timeline hatches casual and reserve roles, and every bar has its value in text.

## Type

Archivo for headings, Space Grotesk for text, and the system monospace for small labels.

| Class | Size | Used for |
|---|---|---|
| `.display-type` | 22% of its column, up to 156px | The name on the homepage, nowhere else |
| `.page-title` | 40 to 72px | Each page's `h1` |
| `.section-title` | 30 to 44px | Section `h2` |
| `text-lg` | 18px | Introductions |
| Default | 16px | Body text |
| `text-sm` | 15px | Supporting text |
| `.eyebrow` | 13px, uppercase, cobalt | The page name above an `h1` |
| `.label` | 13px | Metadata |

13px is the smallest text on the site.

## Layout

- `Container` is 1280px wide at most, with 20, 32 or 48px side gutters.
- `.section-space` gives sections 56 to 96px above and below. Neighbouring sections alternate between page and card backgrounds, with a hairline between them.
- `.grid-texture` draws the brand grid behind page headers only, fading out towards the bottom.
- The main links show from 768px. Below that they move into the menu, and Contact stays visible.
- Every page works from 320px wide with no sideways scrolling.

## Components

| Component | What it does |
|---|---|
| `PageHeader` | Page name, `h1`, optional introduction and action |
| `SectionHeading` | Section title, optional description and link |
| `CareerTimeline` | Every role on one time axis, built from `lib/data.ts` |
| `ExperienceCard` | One role in full, with its achievements behind a toggle |
| `ProjectCard` | One public repository. The whole card is the link |
| `LinkButton`, `Button` | 44px tall, or 52px for `lg`. Hover fills with ink |
| `.disclosure` | The shared style for every `<details>` toggle |

## Motion

Colour changes take 150ms and a few small arrows move. Nothing fades or slides in, so content is visible straight away and without JavaScript. Reduced-motion settings turn the rest off.

## Words

- First person, plain and short, in Australian English.
- Name things the same way everywhere. The link, page label and page title for `/github` all say Projects.
- Only claim what `lib/data.ts` or a public repository supports.

## Avoid

- Rounded corners, shadows, gradients or a second accent colour.
- CSS outside a cascade layer. It beats every Tailwind utility, which once turned all the coloured borders grey.
