# CLAUDE.md — Tremor BE

Guida operativa per l'agente Claude Code su tutti i lavori del backend (cartella `tremors-be/`). Le regole qui sotto sono vincolanti e prevalgono sui comportamenti di default. Per la struttura del repository vedi il `CLAUDE.md` nella root.

Percorsi: quelli relativi (`src/…`, `tests/…`, `docs/…`) partono da `tremors-be/`. Spec-kit (`.specify/`), le spec (`specs/`) e la configurazione di Claude Code (`.claude/`) sono nella **root del repository**. I comandi `dotnet` vanno lanciati da `tremors-be/`.

## 1. Il progetto in una riga

**Tremor** è la piattaforma di visualizzazione in tempo reale dei dati relativi ai terremoti in tutto il mondo. Questa cartella è il backend: **.NET 10 (C# 14)**, ASP.NET Core con **Minimal API** (nessun controller MVC), Entity Framework Core, test con xUnit e `WebApplicationFactory`.

Prerequisito: SDK .NET 10 installato (`dotnet --list-sdks` deve mostrare una versione `10.x`). I progetti usano `<TargetFramework>net10.0</TargetFramework>`.

## 2. Documentazione AS-IS (leggere prima di toccare il codice)

La fotografia dello stato attuale del backend è in **`docs/PROJECT_DOCUMENTATION.md`**. Consultarla, invece di ricostruire da zero, per: architettura e bootstrap, endpoint esposti e contratti verso il FE, modello dati e migrazioni, autenticazione, configurazione ed env var, build/Docker/CI, testing e baseline di test rossi, problemi noti.

Quando una modifica cambia l'as-is (nuovi endpoint, contratti, tabelle o migrazioni, env var, dipendenze, tooling), **aggiornare la sezione corrispondente di `docs/PROJECT_DOCUMENTATION.md` nella stessa task**. Se cambia un contratto usato dal FE, segnalarlo esplicitamente nel recap finale. Il `README.md` resta il quick-start per gli umani.

## 3. Processo obbligatorio: Spec-Driven Development con spec-kit

Ogni task (feature, bugfix non banale, refactor strutturale) segue il flusso **spec-kit** (`.specify/` nella root), nell'ordine:

1. `/speckit-constitution`: solo se la constitution (`.specify/memory/constitution.md`) è ancora un template o va aggiornata.
2. `/speckit-specify`: spec della feature (`specs/<n>-<slug>/spec.md` nella root), scritta in termini di comportamento, senza dettagli implementativi.
3. `/speckit-clarify`: risolvere le ambiguità **prima** di pianificare. Non inventare requisiti: se qualcosa non è chiaro, chiedere.
4. `/speckit-plan`: piano tecnico, ancorato all'as-is di `docs/PROJECT_DOCUMENTATION.md` e all'architettura di §5.
5. `/speckit-tasks`: `tasks.md` ordinato per dipendenze. Ogni task di codice va formulata come coppia *test → implementazione*.
6. `/speckit-analyze`: consistenza spec/plan/tasks prima di scrivere codice.
7. `/speckit-implement`: esecuzione delle task, **in TDD** (vedi §4). `/speckit-converge` per riallineare `tasks.md` al codice se serve.

Non saltare passi. Una richiesta "veloce" che non ha spec non si implementa: si crea la spec (anche minimale) e si procede. Fanno eccezione solo correzioni di typo o di documentazione.

**Bugfix:** la spec contiene comportamento atteso vs osservato, passi per riprodurre e il criterio "il bug è risolto quando…". La prima task è sempre un test che riproduce il bug e fallisce.

Se durante l'implementazione emerge un problema nella spec o nel piano, fermarsi e correggere l'artefatto alla fonte (`spec.md`, `plan.md`, `tasks.md`), poi riprendere. Il codice non deve divergere dalla spec.

## 4. TDD obbligatorio, enforced da Probity

Nel repo è attivo **Probity** (`@nizos/probity`): un hook `PreToolUse` su `Bash|Write|Edit|NotebookEdit` (in `.claude/settings.json` nella root) che esegue `probity --agent claude-code` prima di ogni scrittura di file o comando shell. Probity legge direttamente il transcript della sessione, quindi non serve un reporter per xUnit: vede i run di `dotnet test` che l'agente esegue. Le regole sono in `probity.config.ts` **nella root del repository** (`enforceTdd()` su `tremors-be/src/**` e `tremors-be/tests/**`). Sta nella root perché Probity cerca la config risalendo dalla directory corrente della sessione e, se non la trova, blocca ogni azione anche fuori dal BE. Probity **blocca** le modifiche a codice di produzione senza un test rosso a monte e le implementazioni che vanno oltre ciò che i test richiedono.

Ciclo da rispettare per ogni task di codice:

1. **Red**: scrivere *un* test che descrive il comportamento atteso; eseguirlo (`dotnet test --filter "FullyQualifiedName~<NomeTest>"`) e verificare che fallisca per il motivo giusto, non per un errore di compilazione o di setup. Riportare l'output del fallimento.
2. **Green**: scrivere il minimo codice che lo fa passare. Niente di più.
3. **Refactor**: migliorare struttura e nomi a test verdi, un passo alla volta, rieseguendo i test.

Regole:

- Mai scrivere codice di produzione senza un test rosso che lo richieda.
- Mai modificare un test per farlo passare, a meno che il test sia sbagliato rispetto alla spec: in quel caso dichiararlo esplicitamente.
- Non disabilitare Probity, non rimuovere o modificare il hook in `.claude/settings.json`, non restringere i `files` di `probity.config.ts` per escludere codice. Se Probity blocca, il motivo è quasi sempre che manca il test rosso: scriverlo.
- Non usare la shell per scrivere o modificare sorgenti (`echo >`, `sed -i`, `cat <<EOF`…) al posto di `Edit`/`Write`.
- Eseguire i test con `dotnet test` nella sessione, così Probity vede l'esito: un test fatto girare fuori dalla sessione non conta.
- Prerequisito: Probity installato globalmente (`npm install -g @nizos/probity`, il BE non è un progetto Node). Non installare anche il plugin Claude Code: l'hook è già in `.claude/settings.json` e verrebbe eseguito due volte.
- Un test per volta; test di comportamento, non di implementazione; mocking minimo.
- La suite ha una **baseline di test rossi preesistenti** (vedi documentazione). Non peggiorarla: una task non è finita se aumenta il numero di test falliti. Se si tocca un file con test rossi, sistemarli fa parte della task.

Cosa testare e dove:

| Layer | Tipo di test | Cosa verifica |
|---|---|---|
| Entità | Unit test (`tests/Tremor.UnitTests`) | Regole e invarianti |
| Service | Integration test con DB reale isolato | Query, salvataggi, logica applicativa |
| Endpoint | Integration test con `WebApplicationFactory` | Routing, status code, contratto JSON, validazione |

Per i test sul DB preferire un database reale isolato (es. Testcontainers) a `UseInMemoryDatabase`, che non riproduce il comportamento relazionale. Nomi dei test: `Metodo_Scenario_RisultatoAtteso`, struttura Arrange / Act / Assert.

## 5. Architettura

Flusso: **Endpoint → Service → DbContext → DB**

```
tremors-be/
├── src/
│   └── Tremor.Api/
│       ├── Features/
│       │   └── <Feature>/
│       │       ├── <Feature>Endpoints.cs
│       │       ├── <Feature>Service.cs
│       │       ├── Dtos.cs
│       │       └── <Entità>.cs
│       ├── Data/
│       │   └── AppDbContext.cs
│       ├── Infrastructure/
│       └── Program.cs
└── tests/
    ├── Tremor.UnitTests/
    └── Tremor.IntegrationTests/
```

Il codice si organizza **per feature**, non per tipo tecnico.

**Endpoint (presentation)**

- Raggruppati per feature in una classe statica con extension method `MapXxxEndpoints()` e `MapGroup`.
- Responsabilità: ricevere la request, validare la **forma** dei dati, chiamare il service, mappare il risultato nello status code corretto (200, 201, 204, 400, 404, 409).
- Usare `TypedResults` e dichiarare `Produces…` per OpenAPI.
- Vietato: logica di business, accesso diretto al `DbContext`, `try/catch` per mappare errori.

**Service**

- Un service per area funzionale, registrato come `Scoped`.
- Usa direttamente `AppDbContext`. Non introdurre repository generici sopra EF Core senza un motivo documentato nel plan.
- Letture: `AsNoTracking()` + proiezione `Select` direttamente nel DTO.
- Scritture: caricare l'entità, chiamare i suoi metodi, `SaveChangesAsync`.
- Restituisce sempre DTO, mai entità. Se cresce troppo, dividerlo (es. `XxxQueries` / `XxxCommands`). Evitare dipendenze circolari tra service.

**Entità**

- Le regole legate a un'entità stanno nell'entità (metodi, setter privati), non sparse nei service.
- Violazione di una regola di business: `DomainException`.

**Errori**

- Gestione centralizzata con `IExceptionHandler` e risposte `ProblemDetails`: `DomainException` → 409, `NotFoundException` → 404, validazione → 400, altro → 500.

**Convenzioni**

- Ogni metodo async accetta e propaga `CancellationToken`.
- DTO di request e response come `record`. Mai esporre entità EF nelle risposte.

## 6. Qualità del codice: regola del boy scout

**Il codice deve essere lasciato migliore di come è stato trovato.** Ogni task include, nella fase Refactor, un miglioramento misurabile dell'area toccata (nomi, metodi più corti, duplicazione rimossa, tipi più stretti, endpoint più sottili, test più leggibili). Non è opzionale e non è "scope creep" purché resti circoscritto ai file toccati. Miglioramenti più ampi si propongono come nuova spec.

Le skill installate vanno **usate attivamente**, non solo conosciute:

| Fase | Skill da invocare |
|---|---|
| Ciclo Red-Green-Refactor | `tdd` |
| Scrittura/revisione di test | `testing` (xUnit, `WebApplicationFactory`, Testcontainers) |
| Scrittura di codice C# | `modern-csharp` |
| Green e Refactor | `clean-code` (naming, SRP, metodi piccoli, gestione errori, commenti) |
| Refactor di codice esistente o code smell | `refactoring-patterns` (trasformazioni nominate, sequenze sicure con test-guard) |
| Endpoint Minimal API, routing, OpenAPI | `minimal-api` |
| Registrazione servizi e lifetime | `dependency-injection` |
| `IExceptionHandler`, `ProblemDetails`, validazione | `error-handling` |
| Query, proiezioni, migrazioni EF Core | `ef-core` (migrazioni guidate: `migrate`) |
| Prima di chiudere una task | `verify`; `/code-review` sul diff; `/simplify` per pulizia |

Vincoli specifici del repo:

- `<Nullable>enable</Nullable>` e warning trattati come errori; niente `!` (null-forgiving) né `#pragma warning disable` nuovi senza motivazione nel plan.
- `dotnet build`, `dotnet test` e `dotnet format --verify-no-changes` devono passare.
- Non introdurre nuovi pacchetti NuGet senza motivarlo nel plan della spec.
- Le migrazioni EF Core si generano con `dotnet ef migrations add`, mai a mano, e fanno parte della stessa task che modifica il modello.
- Rispettare i pattern documentati. Se un pattern esistente è un problema noto, segnalarlo nella spec anziché replicarlo.
- Non aggiungere codice morto, né lasciare quello che si incontra nei file toccati.

## 7. Comandi

```bash
dotnet run --project src/Tremor.Api             # avvio API in locale
dotnet build                                     # build della solution
dotnet test                                      # tutta la suite
dotnet test --filter "FullyQualifiedName~<Nome>" # singolo test o classe
dotnet format --verify-no-changes                # verifica formattazione
dotnet ef migrations add <Nome> --project src/Tremor.Api
```

## 8. Definizione di "task conclusa"

Una task è conclusa solo se **tutte** le condizioni valgono:

1. Esiste la spec/plan/tasks in `specs/…` (root) e la task è spuntata in `tasks.md`.
2. Ogni modifica di codice è nata da un test rosso ed è passata dal ciclo Red-Green-Refactor con Probity attivo.
3. `dotnet test` non ha più test falliti di prima; `dotnet build` e `dotnet format --verify-no-changes` passano.
4. Il codice rispetta l'architettura di §5 (endpoint sottili, logica nei service/entità, DTO in uscita).
5. L'area toccata è oggettivamente più pulita (refactor applicato con le skill di §6).
6. `docs/PROJECT_DOCUMENTATION.md` è aggiornata se l'as-is è cambiato.
7. Il recap finale all'utente riporta fedelmente cosa è stato fatto, cosa non è stato fatto e perché, e segnala eventuali cambi di contratto verso il FE.

## 9. Git

- Branch di lavoro: mai committare direttamente su `main`. Commit/push solo su richiesta esplicita.
- I messaggi di commit seguono Conventional Commits (`tipo(scope): descrizione`, scope = feature toccata). Non mettere la tua firma né trailer `Co-Authored-By` alla fine.
- Messaggi di commit in italiano, coerenti con la history (`git log`).
- Non committare log di debug di Probity (`--debug`), `.env`, `appsettings.*.local.json` o altri file con segreti e connection string, percorsi assoluti personali, cartelle `bin/` e `obj/`.

## 10. Commenti

- Seguendo la logica del clean code, metodi, classi e variabili si devono spiegare da soli: non mettere commenti se non è necessario.
- Se serve spiegare *cosa* fa un blocco, estrarlo in un metodo con un nome che lo dica.
- Un commento è ammesso solo per un *perché* non esprimibile nel codice (vincolo esterno, workaround per un bug noto con link) o per i `///` che alimentano la documentazione OpenAPI.
