# Tremor

Piattaforma di visualizzazione in tempo reale dei dati relativi ai terremoti in tutto il mondo.

| Cartella | Contenuto |
|---|---|
| `tremors-fe/` | Frontend Next.js — vedi `tremors-fe/CLAUDE.md` |
| `tremors-be/` | Backend ASP.NET Core — vedi `tremors-be/CLAUDE.md` |
| `specs/` | Spec delle feature (spec-kit) |
| `.specify/` | spec-kit: template, script, constitution |
| `.claude/` | Configurazione Claude Code (hook, skill) |

## For developer

Configurazione locale **non versionata** necessaria per lavorare con Claude Code su questo repository. Va ripetuta su ogni macchina dopo il clone.

### Prerequisiti

- Node.js ≥ 22 (frontend, TDD Guard, Probity).
- SDK .NET 10 (backend): `winget install Microsoft.DotNet.SDK.10`, poi verificare con `dotnet --list-sdks`.

### TDD Guard (frontend)

TDD Guard è attivo solo sul frontend. Gli hook sono versionati in `.claude/settings.json`, ma la limitazione a `tremors-fe/` sta in `.claude/tdd-guard/data/config.json`, che è nel `.gitignore`.

1. Installare la CLI globalmente:

   ```bash
   npm install -g tdd-guard
   ```

2. Creare `.claude/tdd-guard/data/config.json` nella root del repository:

   ```json
   {
     "ignorePatterns": [
       "!**/tremors-fe/**",
       "*.md",
       "*.txt",
       "*.log",
       "*.json",
       "*.yml",
       "*.yaml",
       "*.xml",
       "*.html",
       "*.css",
       "*.erb",
       "*.rst"
     ]
   }
   ```

   - `!**/tremors-fe/**` fa ignorare a TDD Guard tutti i file **fuori** da `tremors-fe/` (backend, documentazione in root, spec).
   - Le altre voci sono gli `ignorePatterns` di default di TDD Guard: impostando `ignorePatterns` i default vengono sostituiti, quindi vanno ripetuti.

   Senza questo file TDD Guard valuterebbe anche le modifiche al backend sulla base dei test Vitest del frontend.

3. Installare le dipendenze del frontend (`cd tremors-fe && npm install`): il reporter `tdd-guard-vitest` scrive i risultati dei test in `.claude/tdd-guard/data/test.json`.

L'agente non può leggere né scrivere `.claude/tdd-guard/` (regola `deny` in `.claude/settings.json`): il file va creato a mano.

### Probity (backend)

Probity è attivo solo sul backend. L'hook (`.claude/settings.json`) e le regole (`probity.config.ts` nella root, limitate a `tremors-be/src/**` e `tremors-be/tests/**`) sono versionati; serve solo installare la CLI globalmente:

```bash
npm install -g @nizos/probity
```

- L'hook invoca il comando `probity`: se la CLI non è installata il hook fallisce e il TDD sul backend **non viene applicato**, senza bloccare nulla.
- Non installare anche il plugin Claude Code di Probity: l'hook è già configurato e verrebbe eseguito due volte.
- Probity usa la sessione Claude Code già autenticata per le sue verifiche AI: non servono API key.
- Per il debug: `probity --agent claude-code --debug <file.jsonl>`. Non committare i log di debug.
