import React, { useState } from 'react';

// Password d'ingresso: cambiala qui prima di pubblicare l'app.
// ATTENZIONE (leggi il README): questa è una protezione "leggera", visibile a chi
// guarda il codice sorgente pubblicato. Impedisce l'accesso casuale a chi trova
// l'URL, ma non è una vera sicurezza — i dati restano leggibili da chi conosce
// la struttura del database Firestore (le cui regole sono aperte, come da vostra prassi).
const APP_PASSWORD = 'Frascati2026';
const STORAGE_FLAG = 'dossier_famiglia_unlocked';

export default function PasswordGate({ children }) {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(STORAGE_FLAG) === 'yes');
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  if (unlocked) return children;

  function tryUnlock(e) {
    e.preventDefault();
    if (value === APP_PASSWORD) {
      localStorage.setItem(STORAGE_FLAG, 'yes');
      setUnlocked(true);
    } else {
      setError(true);
      setValue('');
    }
  }

  return (
    <div className="gate-screen">
      <form className="gate-box" onSubmit={tryUnlock}>
        <div className="gate-title">Dossier Famiglia</div>
        <div className="gate-sub">Accesso privato</div>
        <input
          type="password"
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
