---
name: Federal Academic Management
colors:
  surface: '#fbf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae8e7'
  surface-container-highest: '#e4e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#414750'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0f0'
  outline: '#727781'
  outline-variant: '#c1c7d1'
  surface-tint: '#1a619d'
  primary: '#003e6b'
  on-primary: '#ffffff'
  primary-container: '#005691'
  on-primary-container: '#a0cbff'
  inverse-primary: '#9ecaff'
  secondary: '#575f67'
  on-secondary: '#ffffff'
  secondary-container: '#d8e1ea'
  on-secondary-container: '#5b646b'
  tertiary: '#393d40'
  on-tertiary: '#ffffff'
  tertiary-container: '#505457'
  on-tertiary-container: '#c5c8cb'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d1e4ff'
  primary-fixed-dim: '#9ecaff'
  on-primary-fixed: '#001d36'
  on-primary-fixed-variant: '#00497c'
  secondary-fixed: '#dbe4ed'
  secondary-fixed-dim: '#bfc8d0'
  on-secondary-fixed: '#141d23'
  on-secondary-fixed-variant: '#3f484f'
  tertiary-fixed: '#e0e3e6'
  tertiary-fixed-dim: '#c4c7ca'
  on-tertiary-fixed: '#181c1e'
  on-tertiary-fixed-variant: '#43474a'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e1'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  code:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  container-max: 1280px
  gutter: 20px
---

## Brand & Style

This design system is engineered for the Brazilian Federal Institute (IFBA) textbook management system. The aesthetic is **Corporate / Modern**, prioritizing institutional authority, high-density data management, and absolute clarity. 

The design narrative is built on the principle of "Instructional Utility"—where every UI element serves to reduce the cognitive load of administrators and students navigating large inventories. It blends a structured, professional framework with modern digital affordances like soft elevation and refined typography to ensure the system feels like a contemporary tool rather than a legacy database. 

The target audience requires an interface that balances high information density with accessibility, ensuring that long-form tables and complex distribution workflows remain legible and efficient.

## Colors

The palette is anchored by **Institutional Blue**, representing stability and the federal identity. 

- **Primary:** Used for key actions, active states, and primary branding elements.
- **Secondary/Neutral:** A scale of cool grays provides the structural scaffolding. `#F8F9FA` is the canvas for the entire application to reduce eye strain during prolonged use.
- **Semantic:** These colors are reserved strictly for status communication (e.g., "In Stock," "Damaged," "Overdue"). They must meet WCAG AA contrast ratios against the white paper backgrounds.
- **Text:** Primary body text uses `#333333` to ensure a sharp, high-contrast reading experience without the harshness of pure black.

## Typography

The system utilizes **Inter** for its exceptional legibility in data-heavy environments and its neutral, systematic tone.

- **Scale:** The hierarchy is intentionally tight. Large headlines are reserved for page titles and dashboard overviews.
- **Body Text:** The standard for data tables and forms is `body-md` (14px), providing a balance between information density and readability.
- **Labels:** Used for table headers and form input labels, employing a slightly heavier weight (500) and increased letter spacing for quick scanning.
- **Mobile Adaptation:** For screens smaller than 768px, `headline-xl` should scale down to `24px` to maintain visual balance within the narrower viewport.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a maximum container width of 1280px for desktop to prevent line lengths from becoming unreadable.

- **Grid:** A 12-column system is used for dashboards. On mobile, this collapses to a single column with 16px side margins.
- **Rhythm:** An 8px base unit (linear scale) governs all padding and margins. 
- **Density:** This design system adopts a "High Density" approach for management screens. Data tables should utilize 8px vertical padding (small) or 12px (standard) to maximize the number of visible rows.
- **Breakpoints:**
  - Mobile: < 600px
  - Tablet: 600px - 1024px
  - Desktop: > 1024px

## Elevation & Depth

To align with Material Design principles while maintaining a clean, professional look, the system uses **Tonal Layers** combined with **Ambient Shadows**.

- **Level 0 (Flat):** The main background (`#F8F9FA`).
- **Level 1 (Raised):** Cards, data tables, and white surface containers. These use a very soft, diffused shadow: `0px 2px 4px rgba(0, 0, 0, 0.05)`.
- **Level 2 (Interaction):** Hover states for cards or active dropdowns. The shadow deepens slightly: `0px 4px 8px rgba(0, 0, 0, 0.1)`.
- **Level 3 (Overlay):** Modals and snackbars. These use a high-diffusion shadow to create clear separation from the management UI: `0px 12px 24px rgba(0, 0, 0, 0.15)`.

Outlines are used sparingly, primarily for form inputs and button borders, keeping the interface feeling open and modern.

## Shapes

The design system uses **Soft** geometry (4px / 0.25rem).

- **Standard Elements:** Buttons, input fields, and small cards use a 4px radius. This provides a professional edge that is softer than a sharp 90-degree corner but remains serious.
- **Large Components:** Modals and large dashboard containers use `rounded-lg` (8px) to soften the visual impact of large surfaces.
- **Selection Indicators:** Small indicators (like active tab underlines or status dots) may remain sharp or fully circular depending on the context.

## Components

### Buttons
- **Primary:** Solid `#005691` with white text. 4px border radius.
- **Secondary:** Outlined with `#005691` or solid light gray.
- **States:** Hover states should darken the background color by 10%. Active states should show a subtle inset shadow.

### Input Fields
- **Style:** Filled or Outlined (Material standard). 
- **Focus:** 2px solid primary color border with a subtle blue glow.
- **Density:** Use "dense" variants (32px - 40px height) for inventory entry forms.

### Cards
- **Construction:** White background, 4px radius, Level 1 shadow. 
- **Header:** Include a subtle 1px border-bottom to separate title sections from content.

### Data Tables
- **Header:** Light gray background (`#F2F4F6`), bold labels, sticky position for long lists.
- **Rows:** Zebra striping is optional; use 1px solid gray dividers between rows as a default.
- **Action Icons:** Use consistent iconography for "Edit", "Delete", and "Transfer" (Material Icons library).

### Chips/Tags
- **Status Tags:** Use low-saturation backgrounds with high-saturation text of the same hue (e.g., Light Green background with Dark Green text) to denote book status without overwhelming the user.

### Additional Components
- **Search Bar:** Large, persistent search bar in the header with a "Filter" icon for advanced book queries.
- **Pagination:** Clear, centered pagination at the bottom of all inventory lists.