# Components

- `src/components/ui/` icons, badges, breadcrumbs, JSON-LD
- `src/components/site/` cards, FAQ, ads, consent, search, contact
- `src/components/layout/` header and footer
- `src/components/admin/` forms, sidebar, topbar, editors
- `src/tools/<name>/` one folder per tool; shared fields in `src/tools/shared/`

Several design components are CSS classes or grouped in one file.

## Add a tool
1. Create `src/tools/<name>/` with the component (and `calc.ts` for formulas).
2. Register it in `src/tools/registry.tsx` and `COMPONENT_KEYS` (`src/collections/admin.ts`).
3. In admin, Tools, New tool: choose the component and publish.
