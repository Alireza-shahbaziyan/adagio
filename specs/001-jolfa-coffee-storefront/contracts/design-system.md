# Contract: Jolfa Coffee Design System (Palette and Theme Tokens)

**Feature**: Jolfa Coffee storefront | **Branch**: `jolfa-coffee` | **Date**: 2026-12-22

This contract locks the approved brand palette and the user-approved Light/Dark semantic color-token mapping exactly as recorded in `specs/001-jolfa-coffee-storefront/spec.md` §“Proposed Light/Dark Semantic Color-Token Mapping”. Implementation MUST NOT redesign, reorder, reinterpret, or replace values. The mapping is implemented through existing Tailwind v4 CSS variables/shadcn tokens in `app/globals.css` and consumed by components via semantic classes/CSS variables.

## 1. Approved complete brand palette (8 colors)

| Color          | HEX        |
| -------------- | ---------- |
| Navy           | `#08063A`  |
| Orange         | `#C44900` |
| Burgundy       | `#43031F`  |
| White          | `#FFFFFF`  |
| Green          | `#183A37`  |
| Cream          | `#EFD6AC`  |
| Turquoise Blue | `#ABE6DF`  |
| Black          | `#000000`  |

Black `#000000` is approved (UQ-016 resolved). No incomplete/substituted values.

## 2. Theme-specific semantic mapping (normative, exact)

Separate Light and Dark token sets; **not simple inversion**. Required role coverage: page backgrounds, surfaces, elevated surfaces, primary/secondary text, borders/divider, primary actions (rest/hover/active/disabled), secondary actions (rest/hover/active), links (default/hover/active/visited), focus indicators, disabled states, feedback states (success/warning/error/info), and component coverage (navigation, product cards, forms, dialogs, footer).

| Semantic token                                    | Light                                                                                                         | Dark                                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `page-background`                                 | Cream `#EFD6AC`                                                                                               | Navy `#08063A`                                                                                                   |
| `surface` (cards, nav, footer, form fields)       | White `#FFFFFF`                                                                                               | Black `#000000`                                                                                                  |
| `surface-elevated` (dialogs, menus, popovers)     | White `#FFFFFF` + Orange `#C44900` border                                                                    | Burgundy `#43031F` + Cream `#EFD6AC` border                                                                      |
| `text-primary`                                    | Navy `#08063A`                                                                                                | Cream `#EFD6AC`                                                                                                  |
| `text-secondary`                                  | Burgundy `#43031F`                                                                                            | Turquoise Blue `#ABE6DF`                                                                                         |
| `border` / `divider-strong`                       | Orange `#C44900`                                                                                             | Cream `#EFD6AC`                                                                                                  |
| `border-subtle` / `divider-subtle`                | Navy `#08063A` at 14% alpha (`rgba(8, 6, 58, 0.14)`), approx. `#DCDCE3` on White / `#CFB99C` on Cream         | Cream `#EFD6AC` at 16% alpha (`rgba(239, 214, 172, 0.16)`), approx. `#26221C` on Black / `#2D274C` on Navy       |
| `action-primary` rest                             | Orange `#C44900` bg / White `#FFFFFF` text                                                                   | Orange `#C44900` bg / White `#FFFFFF` text                                                                      |
| `action-primary` hover                            | Burgundy `#43031F` bg / White `#FFFFFF` text                                                                  | Cream `#EFD6AC` bg / Navy `#08063A` text                                                                         |
| `action-primary` active                           | Navy `#08063A` bg / White `#FFFFFF` text                                                                      | Turquoise Blue `#ABE6DF` bg / Navy `#08063A` text                                                                |
| `action-primary` disabled (surface/text/border)   | Navy 10% over White ≈ `#E6E6EB`; text Navy 65% over White ≈ `#5E5D7F`; border Navy 55% over White ≈ `#777693` | Cream 12% over Black ≈ `#1D1A15`; text Cream 65% over Black ≈ `#9B8B70`; border Cream 55% over Black ≈ `#83765F` |
| `action-secondary` rest                           | White `#FFFFFF` bg / Navy `#08063A` text / Orange `#C44900` border                                           | Black `#000000` bg / Cream `#EFD6AC` text / Cream `#EFD6AC` border                                               |
| `action-secondary` hover                          | Cream `#EFD6AC` bg / Navy `#08063A` text / Burgundy `#43031F` border                                          | Burgundy `#43031F` bg / Cream `#EFD6AC` text / Cream `#EFD6AC` border                                            |
| `action-secondary` active                         | Navy `#08063A` bg / White `#FFFFFF` text / Navy border                                                        | Cream `#EFD6AC` bg / Navy `#08063A` text / Cream border                                                          |
| `link` default                                    | Burgundy `#43031F`                                                                                            | Turquoise Blue `#ABE6DF`                                                                                         |
| `link` hover                                      | Navy `#08063A` + underline                                                                                    | White `#FFFFFF` + underline                                                                                      |
| `link` active                                     | Green `#183A37`                                                                                               | Cream `#EFD6AC`                                                                                                  |
| `link` visited                                    | Green `#183A37` + dotted underline                                                                            | Cream `#EFD6AC` + dotted underline                                                                               |
| `focus-ring` (2px outer + 2px inner contrast gap) | Outer Navy `#08063A` + inner White `#FFFFFF`                                                                  | Outer Turquoise Blue `#ABE6DF` + inner Black `#000000`                                                           |
| `feedback-success`                                | Green `#183A37` surface / White `#FFFFFF` text                                                                | Green `#183A37` surface / Cream `#EFD6AC` text / Turquoise Blue `#ABE6DF` border                                 |
| `feedback-warning`                                | Orange `#C44900` surface / White `#FFFFFF` text                                                              | Orange `#C44900` surface / White `#FFFFFF` text                                                                 |
| `feedback-error`                                  | Burgundy `#43031F` surface / White `#FFFFFF` text                                                             | Burgundy `#43031F` surface / Cream `#EFD6AC` text / Orange `#C44900` border                                     |
| `feedback-info`                                   | Turquoise Blue `#ABE6DF` surface / Navy `#08063A` text / Navy `#08063A` border                                | Turquoise Blue `#ABE6DF` surface / Navy `#08063A` text / no border required                                      |
| `scrim` / overlay                                 | Black `#000000` at 60% alpha (`rgba(0, 0, 0, 0.6)`)                                                           | Black `#000000` at 60% alpha (`rgba(0, 0, 0, 0.6)`)                                                              |

**Proposed derived alpha tokens (must remain exactly as recorded)**: `border-subtle`, disabled surface/text/border, `scrim`; no new brand hues. If implementation identifies a missing neutral token, record a proposal requiring approval rather than adding a new brand color.

## 3. Contrast/accessibility requirements

- WCAG 2.1 AA: normal text ≥4.5:1; large text (≥18pt/14pt bold) and essential UI components ≥3:1; dual focus ring ensures visible focus on every page/surface/feedback panel/action fill. Disabled controls are WCAG-exempt but retain recorded readability ratios (text/surface 5.04:1 L, 5.22:1 D; border/surface 3.52:1 L, 3.90:1 D).
- Known failing combinations must never be used for those roles (do not redesign): White/Cream 1.41:1; White/Turquoise 1.39:1; Cream/Turquoise 1.02:1; Orange/Cream 3.46:1; Orange/Navy 3.92:1; Orange/Black 4.30:1; Orange/Burgundy 3.38:1 (normal text fails 4.5:1); Orange/Green 2.53:1 (fails 3:1 UI/text); Orange/Turquoise 3.52:1; Navy/Black/Burgundy/Cream/Turquoise on Orange as normal text; dark-on-dark combinations all <3:1 (Navy/Burgundy 1.16, Navy/Black 1.10, Navy/Green 1.55, Burgundy/Black 1.27, Burgundy/Green 1.34, Green/Black 1.70). White on Orange 4.88:1 is the only AA-normal text on Orange.

## 4. Component and interaction contract

- **Navigation/footer**: surface + essential border + text/link/focus tokens; language switcher and visible theme toggle accessible on desktop/mobile, keyboard operable, localized names; no RTL/LTR layout breakage on theme or locale change.
- **Product cards**: surface + border; title/primary text, description/secondary text, backend prices; primary CTA tokens; hover/focus states; no Collections UI.
- **Forms**: surface fields + essential border; labels primary; placeholders/secondary text; localized validation/errors; focus dual ring; disabled tokens; error states use feedback tokens + text/icon (not color alone).
- **Dialogs/menus**: surface-elevated + border; scrim proposal; focus trap/return per existing accessibility patterns; actions use button tokens.
- **State coverage**: hover, active, focus, disabled, visited, loading, empty, error, success/warning/error/info feedback defined separately; theme switch persists where storage available and falls back when unavailable (A-004).
- **Theme bootstrap**: apply theme class/data attribute before hydration to avoid flash; default follows system color scheme with light fallback; no hardcoded dark-only colors.

## 5. Verification requirements

- Automated/static checks confirm all 8 palette values and both theme token sets match this contract; theme persistence/toggle tests; contrast checks for token pairs; component/theme snapshots or tests where useful.
- Manual QA matrix: 4 locales × 2 themes × 2 directions × 4 viewport classes; verify readability, contrast, focus visibility, no overflow, RTL/LTR mirroring, localized text, no Adagio/Collections/international-delivery leakage.
- No application implementation in planning phase; contract is normative for future tasks.
