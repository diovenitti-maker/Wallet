# Dossier Famiglia

App React + Vite + Firebase (Fisco + Patrimonio), pronta per GitHub → Netlify.

## 1. GitHub

1. Vai su github.com → **New repository**
2. Nome a scelta (es. `dossier-famiglia`) — **non usare** i repo esistenti (Cantieri, flussi, ecc.)
3. Public, senza README (lascialo vuoto)
4. Nella pagina della repo, "uploading an existing file" → trascina **tutti i file di questo zip** (decompresso), **tranne** la cartella `node_modules` (non c'è comunque)
5. Commit: "Prima versione"

## 2. Netlify

1. netlify.com → **Add new site** → **Import an existing project** → GitHub → seleziona la repo
2. Build command: `npm run build` (già preconfigurato in `netlify.toml`)
3. Publish directory: `dist` (già preconfigurato)
4. **Deploy site**

## 3. Password d'ingresso — IMPORTANTE

La password è impostata nel file `src/PasswordGate.jsx`, riga con `APP_PASSWORD`.
**Cambiala prima di pubblicare** (default attuale: `Frascati2026`).

⚠️ **Attenzione ai limiti reali di questa protezione**: è una password lato browser,
visibile a chiunque guardi il codice sorgente pubblicato su GitHub (essendo il
repository pubblico, come richiesto dal piano gratuito Netlify). Impedisce l'accesso
casuale a chi trova l'URL, ma:
- Non impedisce a chi legge il codice su GitHub di trovare la password.
- I dati stessi vivono su Firestore con regole `allow read, write: if true` (come
  da vostra configurazione standard) — chiunque conoscesse il percorso del database
  potrebbe leggerli direttamente, a prescindere dalla password sul frontend.

Per una privacy reale servirebbe:
- Rendere la repo **privata** su GitHub (piano gratuito lo consente),
- Aggiungere **Firebase Authentication** invece di una password fissa nel codice,
- Restringere le regole Firestore a utenti autenticati.

Se vuoi, posso predisporre questo livello più robusto in un secondo momento — per
ora la password è un primo filtro, non una cassaforte.

## 4. Dati

I dati sono salvati su Firestore, progetto Firebase **dedicato** (`wallet-a85be`),
collezione `dossier_famiglia`, documento `stato` — non condiviso con nessun'altra
app, come da vostra regola "un progetto Firebase nuovo per ogni app".

## 5. Aggiornamenti futuri

Stesso flusso di sempre: chiedi la modifica, ricevi i file aggiornati, li carichi
su GitHub (sostituendo i file esistenti), Netlify rebuilda in automatico.
