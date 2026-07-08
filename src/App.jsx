import React, { useEffect, useRef, useState } from 'react';
import PasswordGate, { logout } from './PasswordGate.jsx';
import { loadState as loadFromFirestore, saveState as saveToFirestore } from './firebase.js';
import { makeDefaultState } from './defaultState.js';
import { fmtE, fmtE2, calcNetWorth, calcRiepilogoIlaria, calcForfettario } from './calc.js';
import FiscoView from './FiscoView.jsx';
import PatrimonioView from './PatrimonioView.jsx';

const NAV_PATRIMONIO = [
  { id:'dashboard', icon:'🏠', label:'Dashboard' },
  { id:'cc',        icon:'🏦', label:'Conti & Assicurazioni' },
  { id:'immobili',  icon:'🏢', label:'Immobili' },
  { id:'revolut',   icon:'💳', label:'Revolut' },
  { id:'etoro',     icon:'📈', label:'eToro' },
  { id:'collecto',  icon:'🖼️', label:'Collecto' },
  { id:'auto',      icon:'🚗', label:'Auto' },
  { id:'collezioni',icon:'💎', label:'Collezioni fisiche' },
  { id:'amazon',    icon:'📦', label:'Libretti Amazon' },
  { id:'progetti',  icon:'💼', label:'Progetti' },
  { id:'frazionati',icon:'🤝', label:'Investimenti Condivisi' },
];

const TABS_ILARIA = [['riepilogo','🗂','Riepilogo'],['casa','🏡','Casa Frascati'],['attivita','⚕️','Attività'],['previdenza','🛡️','Previdenza & ass.'],['figli','👧','Figli a carico'],['acconti','📅','Acconti & scadenze']];
const TABS_DAMIANO = [['riepilogo','🗂','Riepilogo'],['attivita','📐','Attività'],['acconti','📅','Acconti & scadenze']];

export default function App() {
  return (
    <PasswordGate>
      <Shell />
    </PasswordGate>
  );
}

function Shell() {
  const [state, setState] = useState(null);
  const [saveStatus, setSaveStatus] = useState('loading');
  const [uiMode, setUiMode] = useState('fisco');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [fiscoPerson, setFiscoPerson] = useState('ilaria');
  const [fiscoTab, setFiscoTab] = useState('riepilogo');
  const [menuOpen, setMenuOpen] = useState(false);
  const saveTimer = useRef(null);
  const firstLoad = useRef(true);

  useEffect(() => {
    (async () => {
      try {
        const remote = await loadFromFirestore();
        setState(remote ? { ...makeDefaultState(), ...remote } : makeDefaultState());
        setSaveStatus('saved');
      } catch (e) {
        console.error('Errore caricamento Firestore', e);
        setState(makeDefaultState());
        setSaveStatus('error');
      }
    })();
  }, []);

  useEffect(() => {
    if (!state) return;
    if (firstLoad.current) { firstLoad.current = false; return; }
    setSaveStatus('saving');
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try { await saveToFirestore(state); setSaveStatus('saved'); }
      catch (e) { console.error('Errore salvataggio Firestore', e); setSaveStatus('error'); }
    }, 600);
    return () => clearTimeout(saveTimer.current);
  }, [state]);

  function mutate(fn) {
    setState(s => { const clone = structuredClone(s); fn(clone); return clone; });
  }

  if (!state) {
    return <div className="loading-screen">Caricamento dati…</div>;
  }

  const { total } = calcNetWorth(state);
  let sideLabel = 'Totale netto', sideVal = fmtE(total);
  if (uiMode === 'fisco') {
    const rI = calcRiepilogoIlaria(state);
    const forfD = calcForfettario(state.damiano.attivita, state.fiscoSettings);
    sideLabel = 'Imposte stimate (anno)';
    sideVal = fmtE2(rI.forf.imposta + rI.irpef.totaleDaVersare + forfD.imposta);
  }

  const tabsList = fiscoPerson==='ilaria' ? TABS_ILARIA : TABS_DAMIANO;

  return (
    <div className={`shell ${menuOpen?'menu-open':''}`}>
      <button className="hamburger" onClick={()=>setMenuOpen(o=>!o)}>{menuOpen?'✕':'☰'}</button>
      {menuOpen && <div className="scrim" onClick={()=>setMenuOpen(false)}></div>}

      <nav className="sidebar">
        <div className="sidebar-brand">
          <div className="name">Famiglia</div>
          <div className="sub">{new Date().toLocaleDateString('it-IT',{day:'numeric',month:'short'})}</div>
        </div>

        <div className="mode-switch">
          <button className={'mode-btn'+(uiMode==='fisco'?' active':'')} onClick={()=>{setUiMode('fisco'); setMenuOpen(false);}}>🧾 Fisco</button>
          <button className={'mode-btn'+(uiMode==='patrimonio'?' active':'')} onClick={()=>{setUiMode('patrimonio'); setMenuOpen(false);}}>💰 Patrimonio</button>
        </div>

        {uiMode==='fisco' ? (
          <>
            <div className="person-switch">
              <button className={'person-btn'+(fiscoPerson==='ilaria'?' active':'')} onClick={()=>{setFiscoPerson('ilaria'); setFiscoTab('riepilogo');}}><span className="person-dot dot-ilaria"></span>Ilaria</button>
              <button className={'person-btn'+(fiscoPerson==='damiano'?' active':'')} onClick={()=>{setFiscoPerson('damiano'); setFiscoTab('riepilogo');}}><span className="person-dot dot-damiano"></span>Damiano</button>
            </div>
            <div className="nav-section">
              <div className="nav-label">Sezioni</div>
              {tabsList.map(([id,icon,label]) => (
                <button key={id} className={'nav-item'+(fiscoTab===id?' active':'')} onClick={()=>{setFiscoTab(id); setMenuOpen(false);}}>
                  <span className="nav-icon">{icon}</span><span>{label}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="nav-section">
            <div className="nav-label">Sezioni</div>
            {NAV_PATRIMONIO.map(item => (
              <button key={item.id} className={'nav-item'+(activeSection===item.id?' active':'')} onClick={()=>{setActiveSection(item.id); setMenuOpen(false);}}>
                <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className="sidebar-total">
          <div className="label">{sideLabel}</div>
          <div className="amount">{sideVal}</div>
          <div className="save-indicator">
            {saveStatus==='saving' && <><span className="save-dot dirty"></span>Salvataggio…</>}
            {saveStatus==='saved' && <><span className="save-dot"></span>Salvato su Firebase</>}
            {saveStatus==='error' && <><span className="save-dot" style={{background:'var(--red)'}}></span>Errore di salvataggio</>}
          </div>
          <button className="btn btn-ghost logout-btn" onClick={logout}>🔒 Esci</button>
        </div>
      </nav>

      <main className="main">
        {uiMode==='fisco'
          ? <FiscoView state={state} mutate={mutate} person={fiscoPerson} tab={fiscoTab} />
          : <PatrimonioView state={state} mutate={mutate} section={activeSection} />}
      </main>
    </div>
  );
}
