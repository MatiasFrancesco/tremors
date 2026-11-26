# Tremor BE — Documentazione AS-IS

Fotografia dello stato attuale del backend (`tremors-be/`). Va aggiornata nella stessa task che cambia l'as-is (vedi `CLAUDE.md` §2).

Stato attuale: **non ancora creato**. Esistono solo `CLAUDE.md` e questa documentazione: nessuna solution, nessun progetto, nessun test.

## 1. Architettura e bootstrap

Prevista in `CLAUDE.md` §5: ASP.NET Core Minimal API su .NET 10, organizzazione per feature, flusso Endpoint → Service → `AppDbContext` → DB. Nessun codice presente.

## 2. Endpoint e contratti verso il FE

Nessun endpoint.

## 3. Modello dati e migrazioni

Nessuna entità, nessun `DbContext`, nessuna migrazione. Database non ancora scelto.

## 4. Autenticazione

Non presente.

## 5. Configurazione e variabili d'ambiente

Nessuna. `.env`, `appsettings.*.local.json` e file con segreti non vanno committati.

## 6. Build, Docker, CI

- Build: richiede l'SDK .NET 10.
- Docker: non presente.
- CI: non presente.

## 7. Testing e baseline di test rossi

- Progetti previsti: `tests/Tremor.UnitTests`, `tests/Tremor.IntegrationTests` (xUnit, `WebApplicationFactory`, Testcontainers).
- TDD enforced da Probity: regole in `probity.config.ts` nella root (vedi `CLAUDE.md` §4).
- **Baseline di test rossi: 0** (nessun test).

## 8. Problemi noti

Nessuno.
