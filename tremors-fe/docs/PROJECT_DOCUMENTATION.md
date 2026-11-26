# Tremor FE — Documentazione AS-IS

Fotografia dello stato attuale del frontend (`tremors-fe/`). Va aggiornata nella stessa task che cambia l'as-is (vedi `CLAUDE.md` §2). I numeri di sezione sono referenziati da `CLAUDE.md`: non rinumerarli.

Stato attuale: **scaffold iniziale**. Nessuna feature implementata.

## 1. Panoramica

Frontend di Tremor, la piattaforma di visualizzazione in tempo reale dei terremoti nel mondo. Oggi espone solo una home page vuota.

## 2. Stack e versioni

| Componente | Versione |
|---|---|
| Next.js (App Router) | 16.4.6 |
| React / React DOM | 19.3.0 |
| TypeScript | 5 (`strict`) |
| Vitest | 5.1 |
| React Testing Library | 16.3 (+ `@testing-library/jest-dom`) |
| ESLint | 9 (flat config, `eslint-config-next`) |
| Node | ≥ 22 consigliato (usato in sviluppo: 24) |

## 3. Struttura delle cartelle

```
tremors-fe/
├── docs/PROJECT_DOCUMENTATION.md
├── src/
│   ├── app/            # App Router: layout.tsx, page.tsx (+ page.test.tsx), globals.css
│   └── tests/          # setupTests.ts
├── next.config.ts
├── vitest.config.ts
├── eslint.config.mjs
└── tsconfig.json       # alias @/* → src/*
```

## 4. Setup locale

`npm install` e `npm run dev` da `tremors-fe/`. Per gli hook di Claude Code (TDD Guard) vedi la sezione "For developer" del `README.md` in root.

## 5. Architettura e bootstrap

- `src/app/layout.tsx`: root layout, `<html lang="it">`, metadata (`title: "Tremor"`), importa `globals.css`.
- `src/app/page.tsx`: home, renderizza un `<main />` vuoto.
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`.

## 6. Routing

Una sola route: `/` (`src/app/page.tsx`).

## 7. Stato (Redux)

Non presente. Redux Toolkit è previsto e si aggiunge con la prima feature che lo usa (slice per dominio).

## 8. API / BE

Nessuna chiamata al backend. Le API andranno in `src/api/`. Il backend è in `tremors-be/`.

## 9. Autenticazione (MSAL)

Non presente.

## 10. Flussi funzionali

Nessuno.

## 11. Componenti

Nessun componente oltre a layout e page. Convenzione: `src/components/<area>/`.

## 12. Hook

Nessuno. Convenzione: `src/hooks/<dominio>/`.

## 13. Modelli

Nessuno. Convenzione: `src/models/`.

## 14. Styling

Solo `src/app/globals.css` (reset di base). MUI è previsto ma non installato.

## 15. i18n

Non presente. La lingua della pagina è `it`.

## 16. Accessibilità

La home espone un landmark `main`. Nessun audit eseguito.

## 17. Performance

Nessuna misura. `cacheComponents` e `partialPrefetching` attivi in `next.config.ts`.

## 18. Sicurezza

Nessun dato sensibile né autenticazione.

## 19. Variabili d'ambiente

Nessuna. I file `.env*` sono nel `.gitignore`.

## 20. Build, Docker, CI

- Build: `npm run build` (`next build`).
- Docker: non presente.
- CI: non presente.

## 21. Testing e baseline di test rossi

- Vitest, ambiente jsdom, `globals: true`, setup in `src/tests/setupTests.ts` (registra i matcher di `jest-dom`).
- Test presenti: `src/app/page.test.tsx` (la home renderizza un `main` vuoto).
- **Baseline di test rossi: 0.**

## 22. Code health

`npm run lint`, `npm run typecheck` e `npm run build` puliti sullo scaffold.

## 23. Problemi noti

Nessuno.

## 24. Dipendenze

Solo quelle elencate in §2, più `@vitejs/plugin-react`, `vite-tsconfig-paths`, `jsdom` e `tdd-guard-vitest` (dev).

## 25. Skill

Le skill da usare per fase sono in `CLAUDE.md` §5. Le skill spec-kit (`speckit-*`) sono in `.claude/skills/` nella root.

## 26. TDD Guard

- Hook in `.claude/settings.json` (root): `PreToolUse` su `Write|Edit|MultiEdit|TodoWrite`, `UserPromptSubmit`, `SessionStart`.
- Il reporter `tdd-guard-vitest` è registrato in `vitest.config.ts` con `projectRoot` sulla root del repository e scrive `.claude/tdd-guard/data/test.json`.
- Il guard è limitato a `tremors-fe/` dagli `ignorePatterns` in `.claude/tdd-guard/data/config.json` (non versionato, setup nel `README.md` in root).

Troubleshooting:

- **Il guard blocca anche modifiche fuori dal FE**: manca `.claude/tdd-guard/data/config.json`; crearlo come da `README.md`.
- **Il guard non vede i test**: lanciare i test con `npx vitest run …` da `tremors-fe/`, così il reporter aggiorna `test.json`.
- **`tdd-guard: command not found`**: installare la CLI con `npm install -g tdd-guard`.
