# CLAUDE.md — Tremor

**Tremor** è la piattaforma di visualizzazione in tempo reale dei dati relativi ai terremoti in tutto il mondo. Questo file descrive la struttura del repository; le regole operative di ogni applicazione stanno nel `CLAUDE.md` della sua cartella.

## Struttura del repository

```
tremors/
├── CLAUDE.md          # questo file
├── .claude/           # configurazione Claude Code (hook TDD Guard, skill spec-kit)
├── .specify/          # spec-kit: template, script, constitution (.specify/memory/constitution.md)
├── specs/             # spec di tutte le feature (specs/<n>-<slug>/spec.md, plan.md, tasks.md)
├── probity.config.ts  # regole Probity (TDD sul backend)
├── tremors-fe/        # frontend Next.js — vedi tremors-fe/CLAUDE.md
└── tremors-be/        # backend ASP.NET Core — vedi tremors-be/CLAUDE.md
```

## Frontend → `tremors-fe/CLAUDE.md`

**Tutti i lavori sul frontend seguono `tremors-fe/CLAUDE.md`**: leggerlo per intero prima di iniziare qualsiasi task che tocca `tremors-fe/` (feature, bugfix, refactor, dipendenze, tooling, test). Le sue regole sono vincolanti: Spec-Driven Development con spec-kit, TDD con TDD Guard, qualità del codice, definizione di task conclusa, regole git.

## Cosa resta nella root

- **Spec e spec-kit**: `/speckit-*` lavorano dalla root; le spec vivono in `specs/`, anche quando riguardano il frontend.
- **Probity** (backend): hook `PreToolUse` in `.claude/settings.json` e regole in `probity.config.ts` nella root, limitate a `tremors-be/src/**` e `tremors-be/tests/**`. Dettagli in `tremors-be/CLAUDE.md` §4.
- **TDD Guard**: gli hook sono in `.claude/settings.json` e i dati in `.claude/tdd-guard/data/` (non versionati). Il reporter Vitest del frontend scrive qui tramite `projectRoot`. Il guard vale solo per `tremors-fe/`: la limitazione è negli `ignorePatterns` di `.claude/tdd-guard/data/config.json`, da creare in locale come descritto nella sezione "For developer" del `README.md`.
