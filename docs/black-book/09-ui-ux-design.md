# 9. UI/UX Design System

## 9.1 Design Philosophy
The interface follows a modern dark-dashboard aesthetic optimized for readability, focus, and reduced eye strain. The visual design emphasizes clarity and role-based hierarchy, with consistent card layouts, subtle borders, and muted backgrounds.

## 9.2 Color System
The system uses CSS variables and Tailwind classes to manage colors:

### Dark Theme (Primary)
- Background: #020617 (deep slate)
- Cards: rgba(255,255,255,0.05) layered on dark background
- Borders: rgba(255,255,255,0.10)
- Primary accent: teal/cyan gradient for emphasis

### Light Theme (Secondary)
- Background: white
- Cards: light gray (gray-100 equivalent)
- Borders: gray-200
- Text: near-black for readability

Colors are defined in CSS variables and mapped to Tailwind via theme extensions.

## 9.3 Typography
- Display Font: Space Grotesk (headings and titles)
- Body Font: Inter (content text and labels)

This pairing provides both readability and a modern, professional identity.

## 9.4 Spacing and Layout
Consistent spacing is achieved using a baseline grid and Tailwind spacing tokens:

- Card padding: 16-24px depending on context
- Section gaps: 16-32px
- Forms: 8-12px between inputs

Layouts use flex and grid patterns for alignment and responsiveness.

## 9.5 Component Consistency
Reusable components share consistent styling rules:

- Cards: rounded corners, subtle border, soft background, shadow in modals
- Buttons: consistent sizing with hover states
- Inputs: uniform height, border color, and placeholder styling
- Modals: fixed overlay with a centered dialog and strong visual hierarchy

## 9.6 Responsive Design
The UI uses mobile-first and responsive classes:

- Sidebar collapses on smaller screens.
- Topbar adjusts search visibility based on breakpoints.
- Grids shift from multi-column layouts to single-column layouts on narrow screens.

## 9.7 Accessibility Considerations
- Adequate contrast between text and background.
- Focus states on inputs and buttons.
- Clear labels and consistent typography sizes.

The design ensures usability across devices and supports a professional academic environment.
