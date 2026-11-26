# CLAUDE.md — Tremor FE

Guida operativa per l'agente Claude Code su tutti i lavori del frontend (cartella `tremors-fe/`). Le regole qui sotto sono vincolanti e prevalgono sui comportamenti di default. Per la struttura del repository vedi il `CLAUDE.md` nella root.

Percorsi: quelli relativi (`src/…`, `docs/…`, `vitest.config.ts`) partono da `tremors-fe/`; spec-kit (`.specify/`), le spec (`specs/`) e la configurazione di Claude Code (`.claude/`) sono nella **root del repository**. I comandi `npm` vanno lanciati da `tremors-fe/`.

## 1. Il progetto in una riga

**Tremor** è la piattaforma di visualizzazione in tempo reale dei dati relativi ai terremoti in tutto il mondo. Questa cartella è il frontend: Next.js 16 (App Router, `src/app/`) + React 19 + TypeScript, Vitest + React Testing Library. MUI e Redux Toolkit sono previsti ma non ancora installati: si aggiungono con la prima feature che li usa.

## 2. Documentazione AS-IS (leggere prima di toccare il codice)

La fotografia completa dello stato attuale del sistema è in **`docs/PROJECT_DOCUMENTATION.md`**. Consultarla — non ricostruire da zero — per: architettura e bootstrap (§5), routing (§6), stato Redux (§7), API/BE (§8), autenticazione MSAL (§9), flussi funzionali (§10), cataloghi di componenti/hook/modelli (§11–13), styling (§14), i18n (§15), env vars (§19), build/Docker/CI (§20), **testing e baseline di test rossi (§21)**, code-health e problemi noti (§22–23), skill e TDD Guard (§25–26).

Quando una modifica cambia l'as-is (nuove pagine, API, env var, dipendenze, tooling), **aggiornare la sezione corrispondente di `docs/PROJECT_DOCUMENTATION.md` nella stessa task**. Il `README.md` resta il quick-start per gli umani.

Setup locale (porte, config, vincoli FE↔BE): vedi anche `README.md` e §19–20 della documentazione.

## 3. Processo obbligatorio: Spec-Driven Development con spec-kit

Ogni task — feature, bugfix non banale, refactor strutturale — segue il flusso **spec-kit** (`.specify/` nella root), nell'ordine:

1. `/speckit-constitution` — solo se la constitution (`.specify/memory/constitution.md`) è ancora un template o va aggiornata.
2. `/speckit-specify` — spec della feature (`specs/<n>-<slug>/spec.md` nella root), scritta in termini di comportamento utente, senza dettagli implementativi.
3. `/speckit-clarify` — risolvere le ambiguità **prima** di pianificare.
4. `/speckit-plan` — piano tecnico e design artifacts (ancorati all'as-is di `docs/PROJECT_DOCUMENTATION.md`).
5. `/speckit-tasks` — `tasks.md` ordinato per dipendenze; ogni task di codice deve essere formulata come coppia *test → implementazione*.
6. `/speckit-analyze` — consistenza spec/plan/tasks prima di scrivere codice.
7. `/speckit-implement` — esecuzione delle task, **in TDD** (vedi §4). `/speckit-converge` per riallineare `tasks.md` al codice se serve.

Non saltare passi. Una richiesta "veloce" che non ha spec non si implementa: si crea la spec (anche minimale) e si procede. Fanno eccezione solo correzioni di typo/documentazione.

## 4. TDD obbligatorio — enforced dal TDD Guard (PROBITY)

Nel repo è attivo il hook **TDD Guard - PROBITY** (`.claude/settings.json` nella root: `PreToolUse` su `Write|Edit|MultiEdit|TodoWrite`, `UserPromptSubmit`, `SessionStart`). Legge l'ultimo run di Vitest tramite il reporter `tdd-guard-vitest` registrato in `vitest.config.ts` (con `projectRoot` puntato alla root del repository, scrive `.claude/tdd-guard/data/test.json` nella root) e **blocca** le modifiche a codice di produzione senza un test rosso a monte, e le implementazioni che vanno oltre ciò che i test richiedono.

Ciclo da rispettare per ogni task di codice:

1. **Red** — scrivere *un* test che descrive il comportamento atteso; eseguirlo (`npx vitest run <file>`) e verificare che fallisca per il motivo giusto.
2. **Green** — scrivere il minimo codice che lo fa passare. Niente di più.
3. **Refactor** — migliorare struttura e nomi a test verdi, un passo alla volta, rieseguendo i test.

Regole:
- Il guard è limitato a `tremors-fe/` tramite gli `ignorePatterns` in `.claude/tdd-guard/data/config.json` (non versionato, setup nella sezione "For developer" del `README.md` in root). Non modificarli per escludere codice del FE.
- Non disabilitare il guard (`tdd-guard off`), non usare la shell per scrivere sorgenti al posto di `Edit`/`Write` per evitare il hook. Se il guard blocca, il motivo è quasi sempre che manca il test: scriverlo.
- Non usare la shell per modificare direttamente il codice.
- Un test per volta; test di comportamento, non di implementazione; mocking minimo (skill `frontend-testing-best-practices`, `vitest`).
- Prerequisito: CLI installata globalmente (`npm install -g tdd-guard`); il reporter `tdd-guard-vitest` è una devDependency del progetto.
- Configurazione: `vitest.config.ts`, setup in `src/tests/setupTests.ts`, ambiente jsdom, `globals: true`. Dettagli e troubleshooting in `docs/PROJECT_DOCUMENTATION.md` §26.
- La suite ha una **baseline di test rossi preesistenti** (§21). Non peggiorarla: una task non è finita se aumenta il numero di test falliti. Se si tocca un file con test rossi, sistemarli fa parte della task.

## 5. Qualità del codice — regola del boy scout

**Il codice deve essere lasciato migliore di come è stato trovato.** Ogni task include, nella fase Refactor, un miglioramento misurabile dell'area toccata (nomi, funzioni più corte, duplicazione rimossa, tipi più stretti, test più leggibili). Non è opzionale e non è "scope creep" purché resti circoscritto ai file toccati.

Le skill installate vanno **usate attivamente**, non solo conosciute:

| Fase | Skill da invocare |
|---|---|
| Scrittura/revisione di test | `frontend-testing-best-practices`, `vitest` |
| Green e Refactor | `clean-code` (naming, SRP, funzioni piccole, gestione errori, commenti) |
| Refactor di codice esistente o code smell | `refactoring-patterns` (trasformazioni nominate, sequenze sicure con test-guard) |
| Componenti/hook React, data fetching, bundle | `vercel-react-best-practices` |
| Tipi complessi, utility di tipo | `typescript-advanced-types` |
| UI e form | `accessibility` (WCAG 2.2) |
| Prima di chiudere una task | `/code-review` sul diff; `/simplify` per pulizia |

Vincoli specifici del repo:
- TypeScript `strict`; niente `any` nuovi, niente `// @ts-ignore`. `npm run build` (`next build`), `npm run typecheck` e `npm run lint` devono passare.
- Non introdurre nuove dipendenze senza motivarlo nel plan della spec.
- Rispettare i pattern esistenti documentati (Redux slice per dominio, hook in `src/hooks/<dominio>/`, componenti in `src/components/<area>/`, API in `src/api/`, tipi in `src/models/`). Se un pattern esistente è un problema noto (§23), segnalarlo nella spec anziché replicarlo.
- Non aggiungere codice morto, né lasciare quello che si incontra nei file toccati (§23 elenca quello noto).

## 6. Comandi

```bash
npm run dev        # Next.js dev server
npm run test       # Vitest (watch); npm run test:run per un run singolo; npx vitest run <file> per un singolo file
npm run lint       # ESLint 9 (flat config)
npm run build      # next build — deve passare prima di dichiarare una task conclusa
npm run typecheck  # tsc --noEmit su tutto il progetto, test e vitest.config.ts inclusi
```

## 7. Definizione di "task conclusa"

Una task è conclusa solo se **tutte** le condizioni valgono:
1. Esiste la spec/plan/tasks in `specs/…` (root) e la task è spuntata in `tasks.md`.
2. Ogni modifica di codice è nata da un test rosso ed è passata dal ciclo Red-Green-Refactor con il guard attivo.
3. `npx vitest run` non ha più test falliti di prima; `npm run lint` e `npm run build` passano.
4. L'area toccata è oggettivamente più pulita (refactor applicato con le skill di §5).
5. `docs/PROJECT_DOCUMENTATION.md` è aggiornata se l'as-is è cambiato.
6. Il recap finale all'utente riporta fedelmente cosa è stato fatto, cosa non è stato fatto e perché.

## 8. Git

- Branch di lavoro: mai committare direttamente su `main`. Commit/push solo su richiesta esplicita.
- I messaggi di commit devono seguire le regole del conventional commit. non mettere la tua firma alla fine.
- Messaggi di commit in italiano, coerenti con la history (`git log`).
- Non committare `.claude/tdd-guard/data/`, `.env`, o percorsi assoluti personali.

## 9. Commenti
- seguendo la logica del clean code, le funzioni, metodi, variabili. si devono spiegare da soli, non mettere commenti se non è necessario