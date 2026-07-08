import React, { useState } from 'react';

// Password d'ingresso: cambiala qui prima di pubblicare l'app.
// ATTENZIONE (leggi il README): questa è una protezione "leggera", visibile a chi
// guarda il codice sorgente pubblicato. Impedisce l'accesso casuale a chi trova
// l'URL, ma non è una vera sicurezza — i dati restano leggibili da chi conosce
// la struttura del database Firestore (le cui regole sono aperte, come da vostra prassi).
const APP_PASSWORD = 'IlaDam5';
export const STORAGE_FLAG = 'dossier_famiglia_unlocked';

export function logout() {
  sessionStorage.removeItem(STORAGE_FLAG);
  window.location.reload();
}

export default function PasswordGate({ children }) {
  // sessionStorage invece di localStorage: la password viene richiesta di nuovo
  // ogni volta che si chiude il browser (dura solo per la sessione/scheda corrente).
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(STORAGE_FLAG) === 'yes');
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  if (unlocked) return children;

  function tryUnlock(e) {
    e.preventDefault();
    if (value === APP_PASSWORD) {
      sessionStorage.setItem(STORAGE_FLAG, 'yes');
      setUnlocked(true);
    } else {
      setError(true);
      setValue('');
    }
  }

  return (
    <div className="gate-screen">
      <form className="gate-box" onSubmit={tryUnlock} autoComplete="on" name="login" action="#" method="post">
        <div className="gate-title">Dossier Famiglia</div>
        <div className="gate-sub">Accesso privato</div>
        {/* Campo "username" nascosto in modo accessibile (non display:none, che Safari
            a volte ignora nel riconoscimento del form) + autoComplete corretti: sono gli
            attributi che il Portachiavi iCloud (e i password manager in generale) usano
            per riconoscere un form di login, offrirsi di salvarlo e poi compilarlo da solo
            la volta successiva. */}
        <input
          type="text"
          id="username"
          name="username"
          autoComplete="username"
          defaultValue="famiglia"
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          style={{ position:'absolute', width:1, height:1, padding:0, margin:-1, overflow:'hidden', clip:'rect(0,0,0,0)', whiteSpace:'nowrap', border:0 }}
        />
        <input
          type="password"
          id="password"
          name="password"
          autoComplete="current-password"
          autoFocus
          placeholder="Password"
          value={value}
          onChange={e => { setValue(e.target.value); setError(false); }}
        />
        {error && <div className="gate-error">Password errata, riprova.</div>}
        <button type="submit" className="btn">Entra</button>
      </form>
    </div>
  );
}
