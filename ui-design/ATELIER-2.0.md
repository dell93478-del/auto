# AUTOVERSE 2.0 — Ultra-luxury visual specification

This document supersedes the older visual styling in the retained reference documents.

| Role | Value |
|---|---|
| Canvas | #0B0B0A |
| Surface | #151411 |
| Elevated surface | #1D1B17 |
| Champagne gold | #C8A979 |
| Light gold | #E3C99F |
| Ivory | #F4EEE4 |
| Secondary text | #D0C7B9 |
| Muted text | #A59C8E |

Display: Cormorant Garamond (Georgia fallback). Body: Manrope (Arial fallback). Editorial serif headlines, generous spacing, fine dividers, rectangular controls, restrained animation and photography-led composition. Gold is used for interactive emphasis; red remains available for error feedback. Vehicle paint colors are independent of UI tokens.

Source of truth: `frontend/src/styles/theme.css`, `global.css`, `atelier.css`, `responsive.css` and `animations.css`. Existing routes retain their original functionality. The homepage's 3D studio is opt-in, with the full configurator available on each detail page. Responsive layouts stack on narrow screens, and focus-visible and reduced-motion styles are included.
