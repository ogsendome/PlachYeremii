---
name: Mentora
colors:
  surface: '#f9f9f7'
  surface-dim: '#dadad8'
  surface-bright: '#f9f9f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f4f1'
  surface-container: '#eeeeec'
  surface-container-high: '#e8e8e6'
  surface-container-highest: '#e2e3e0'
  on-surface: '#1a1c1b'
  on-surface-variant: '#414844'
  inverse-surface: '#2f3130'
  inverse-on-surface: '#f1f1ef'
  outline: '#717973'
  outline-variant: '#c1c8c2'
  surface-tint: '#3f6653'
  primary: '#012d1d'
  on-primary: '#ffffff'
  primary-container: '#1b4332'
  on-primary-container: '#86af99'
  inverse-primary: '#a5d0b9'
  secondary: '#3a674f'
  on-secondary: '#ffffff'
  secondary-container: '#bceecf'
  on-secondary-container: '#406d55'
  tertiary: '#34230b'
  on-tertiary: '#ffffff'
  tertiary-container: '#4c381f'
  on-tertiary-container: '#bea181'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c1ecd4'
  primary-fixed-dim: '#a5d0b9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#274e3d'
  secondary-fixed: '#bceecf'
  secondary-fixed-dim: '#a1d1b4'
  on-secondary-fixed: '#002112'
  on-secondary-fixed-variant: '#224f39'
  tertiary-fixed: '#fdddb9'
  tertiary-fixed-dim: '#e0c29f'
  on-tertiary-fixed: '#281803'
  on-tertiary-fixed-variant: '#584329'
  background: '#f9f9f7'
  on-background: '#1a1c1b'
  surface-variant: '#e2e3e0'
typography:
  headline-xl:
    fontFamily: Newsreader
    fontSize: 2.5rem
    fontWeight: '500'
    lineHeight: 3rem
    letterSpacing: -0.015em
  headline-xl-mobile:
    fontFamily: Newsreader
    fontSize: 1.875rem
    fontWeight: '500'
    lineHeight: 2.25rem
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Newsreader
    fontSize: 2rem
    fontWeight: '500'
    lineHeight: 2.5rem
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Newsreader
    fontSize: 1.5rem
    fontWeight: '500'
    lineHeight: 2rem
    letterSpacing: -0.005em
  headline-md:
    fontFamily: Newsreader
    fontSize: 1.5rem
    fontWeight: '500'
    lineHeight: 2rem
  headline-sm:
    fontFamily: Newsreader
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: 1.625rem
  body-lg:
    fontFamily: IBM Plex Sans
    fontSize: 1.0625rem
    fontWeight: '400'
    lineHeight: 1.6875rem
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 0.9375rem
    fontWeight: '400'
    lineHeight: 1.5rem
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: 1.25rem
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: '500'
    lineHeight: 1.125rem
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 0.6875rem
    fontWeight: '500'
    lineHeight: 1rem
    letterSpacing: 0.04em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-md: 1.5rem
  gutter-lg: 2rem
  margin: 1rem
  margin-md: 2rem
  margin-lg: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system establishes a tranquil, intellectually rigorous academic workspace tailored for university students. Drawing inspiration from classic bookbinding, academic journals, and archival field ledgers, the aesthetic balances scholarly tradition with precision software engineering.

### Personality & Emotional Tenor
- **Scholarly & Composed:** The interface feels quiet and deliberate, reducing cognitive clutter during intensive study, research synthesis, and revision.
- **Utilitarian & Editorial:** Prioritizes structured textual hierarchy, dense yet breathable typographical layouts, and tactile, ruled-notebook organization over whimsical or gamified motifs.
- **Authoritative & Trustworthy:** Eliminates hyper-stylized novelty (no glassmorphism, no vibrant neon glows, no synthetic gradients) in favor of timeless academic credibility.

### Negative Constraints
- Strictly avoid purple/violet AI accent tropes or multi-colored spectral gradients.
- Never use frosted glass, ambient drop-glows, or decorative floating blobs.
- Do not apply pill shapes to core containers or buttons; the radius must remain disciplined between 4px and 8px.
- Zero decorative iconography or arbitrary statistics (e.g., "78% brain power active"). Every metric must map to authentic academic utility (e.g., citation count, revision intervals, syllabus coverage).
- Avoid marketing hero graphics, lifestyle photography, and playful emojis across all UI states.

## Colors

The palette simulates high-grade archival paper, binding leather, and deep academic green ink. It is built strictly for high-legibility light mode reading.

### Core Tokens & Usage
- **Canvas Base (`#F9F8F6` / `#F4F2EE`):** The foundational warmth of unbleached notebook paper. Used for page view backgrounds, split-view panels, and canvas underlays.
- **Surface Elevation (`#FFFFFF`):** Clean, crisp paper surfaces for note blocks, flashcards, active ledger panes, and modal sheets.
- **Academic Deep Green (`#1B4332`, hover `#143527`):** The primary intellectual anchor. Applied to primary actions, selected ledger tabs, active focus indicators, and key structural marks.
- **Secondary Forest (`#2D5A43`):** Supporting accent for interactive metadata, secondary badges, and active breadcrumbs.
- **Ink Primary (`#1C1E1D`):** Near-black pigment for body text and headlines, maintaining strong contrast without the harsh glare of `#000000`.
- **Ink Muted (`#636864` & `#7E8580`):** Secondary and tertiary text levels for timestamps, bibliographic citations, and metadata labels.
- **Rule Lines & Separators (`#E5E2DC` & `#DCD8D0`):** Crisp 1px structural dividing lines reminiscent of ruled ledger pages.
- **Tonal Tints:** `#E8EFEA` for active text selection or focused card backgrounds, with `#C4D7CC` for tinted boundary borders.

## Typography

The type system blends the editorial authority of traditional Ukrainian academic publishing with ergonomic interface utility. All chosen typefaces have first-class Cyrillic glyph sets.

### Typographic Hierarchy
- **Editorial Headlines (`Newsreader`):** Used for course titles, lecture headings, chapter breakdowns, and primary conceptual prompts. Conveys deep focus and scholarly rigor. It employs optical sizing and proportional numbers for clear academic display.
- **Interface & Prose (`IBM Plex Sans`):** Engineered for sustained study sessions, long-form reading, AI tutor explanations, and complex UI dialogues. Highly legible across dense information displays.
- **Metadata & Technical Notation (`JetBrains Mono`):** Reserved for syllabus index codes, citation references, timestamps, keyboard shortcuts, equation numbering, and prompt parameters.

### Ukrainian Localization Rules
- Apply standard Ukrainian typographic conventions: use guillemets («...») for primary quotation levels and double quotes („...“) for nested quotes.
- Ensure non-breaking spaces (`&nbsp;`) are set after single-letter prepositions and conjunctions (в, у, з, на, і, та, до) to eliminate typographic orphans.

## Layout & Spacing

The layout model references archival ledgers and multi-column academic texts. It relies on crisp vertical axes and ruled horizontal divisions rather than floaty, dispersed elements.

### Layout Model
- **Dual-Pane and Tri-Pane Workspaces:** The canonical interface configuration pairs a persistent syllabus/notes index (left), a central reading/tutor interaction canvas, and a collapsible reference/source ledger (right).
- **Dense Grid Architecture:** Uses a fluid 12-column grid constrained to a maximum content width of 1440px to ensure line lengths for body text remain between 60 and 80 characters for optimal reading cadence.
- **Dividers & Structural Rules:** Sections are separated by continuous 1px borders (`#E5E2DC`). White space is calculated and purposeful, emphasizing high informational density.

### Responsive Behavior
- **Mobile (< 768px):** Collapses into a single-column document view. Navigation panels and source ledgers transition into full-height bottom-sheets or accessible slide-out drawers. Margins compress to `1rem`.
- **Tablet (768px - 1024px):** Two-pane layout with collapsable context panel. Gutters scale to `1.5rem`.
- **Desktop (> 1024px):** Unrestricted 3-column study desk mode with fixed sidebars, maximizing visibility of source materials alongside interactive AI reasoning panes.

## Elevation & Depth

This design system rejects heavy blurs, floating drop-shadows, and artificial three-dimensional lighting. Depth is communicated structurally through physical layering metaphors: paper sheets laid upon a desk.

### Surface Tiers
- **Desk Level (`#F4F2EE`):** The foundational substrate of the application viewport.
- **Sheet Level (`#F9F8F6`):** Secondary container regions, sidebar panels, and docked study tools.
- **Card/Document Level (`#FFFFFF`):** High-priority focus areas, reading materials, active dialogue blocks, and editable note sheets.

### Boundary Definitions
- **Low-Contrast Ghost Outlines:** Instead of shadows, surfaces are bound by 1px solid borders (`#E5E2DC` on white; `#DCD8D0` on cream).
- **Hard Surface Separation:** When contextual overlays (dropdown menus, popover glossaries) appear, depth is established using a subtle ambient offset: `0 2px 6px rgba(28, 30, 29, 0.06)`, bounded by a solid 1px `#DCD8D0` border.
- **Active Focus Rules:** Active working cards employ a 1px border colored with `#1B4332` or an inner rule line of `#C4D7CC` rather than an outer glowing ring.

## Shapes

The geometric framework mirrors physical stationery, cut cardstock, and bookbindery. Shapes are restrained, clean, and rectilinear.

### Corner Precision
- **Standard Radius (4px / 0.25rem):** Form inputs, action buttons, metadata tags, flashcard containers, and interactive code blocks.
- **Container Radius (8px / 0.5rem):** Modals, large study panes, floating citation trays, and prominent notebook canvases.
- **Pill Shapes Prohibited:** Completely avoid large rounded pills (r >= 16px). All status markers, chips, and buttons maintain intentional, sharp-corner discipline.

## Components

Components reflect an academic notebook environment: concise, high-contrast, informative, and entirely localized in Ukrainian.

### Buttons & Actions
- **Primary Button («Головна дія»):** Solid `#1B4332` background, `#FFFFFF` text, 4px border radius. Hover state transitions to `#143527`. Focus displays an offset 2px `#1B4332` solid border.
- **Secondary Button («Другорядна дія»):** `#FFFFFF` background with 1px `#DCD8D0` border, text in `#1C1E1D`. Hover shifts to `#F4F2EE` with border darkening to `#1C1E1D`.
- **Text/Action Link («Текстова дія»):** Understated `#1B4332` with a subtle 1px dotted underline offset by 3px, shifting to solid on hover.

### Form Inputs & Selectors
- **Text Inputs («Поля вводу»):** Crisp `#FFFFFF` background, 1px `#DCD8D0` border, 4px border radius, text in `#1C1E1D`. Placeholder text in `#7E8580`. On focus, border sharpens to `#1B4332` with no ambient blur.
- **Checkboxes & Radios («Перемикачі та прапорці»):** Square-styled (checkbox: 4px radius; radio: circular), 1px solid border. Checked state uses solid `#1B4332` fill with clean white interior tick mark.

### Academic Ledgers & Cards
- **Note & Problem Cards («Картки конспектів»):** Bound `#FFFFFF` surfaces with 1px `#E5E2DC` perimeter rules. Card headers feature `JetBrains Mono` classification tags (напр. `РОЗДІЛ 4.2`, `ТЕОРЕМА`).
- **Interactive Flashcards («Картки для повторення»):** Structured two-sided layout with clean horizontal divider separating query from conceptual derivation. No playful 3D flips; state changes use rapid cross-fades (120ms ease-out).

### Chips & Metadata Tags
- **Labels («Мітки та статуси»):** Compact `0.75rem` font size in `JetBrains Mono`. Background `#F4F2EE`, border 1px `#E5E2DC`, text `#636864`. Active filter states toggle to background `#E8EFEA`, border `#C4D7CC`, text `#1B4332`.

### AI Dialogue & Tutor Annotation
- **Tutor Response Frame («Відповідь ментора»):** Outlined container with a 3px vertical accent border along the left edge in `#1B4332`. Headers identify the response model and source texts in `label-sm`.
- **Citation Badges («Джерела та цитати»):** Inline interactive badges (напр. `[Дж. 1, с. 42]`) rendered in `label-sm`, tinted with `#E8EFEA` and bordered with `#C4D7CC`. Clicking opens the reference source directly in the secondary ledger pane.