import React, { useState } from 'react';
import { fmtE2, calcCasa, calcForfettario, calcRiepilogoIlaria, calcDetrazioniFamiglia } from './calc.js';

export default function FiscoView({ state, mutate, person, tab }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bannerClosed, setBannerClosed] = useState(false);

  const title = person==='ilaria' ? 'Ilaria' : 'Damiano';
  const sub = person==='ilaria' ? 'Fisioterapista (regime forfettario) · proprietaria casa di Frascati' : 'Ingegnere (regime forfettario)';

  return (
    <div className="fisco-scope">
      <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:12,flexWrap:'wrap'}}>
        <div>
          <div className="page-title">{title}</div>
          <div className="page-meta">{sub}</div>
        </div>
        <button className="gear-btn" onClick={()=>setSettingsOpen(o=>!o)}>⚙ impostazioni fiscali</button>
      </div>

      {!bannerClosed && (
        <div className="banner">
          <span>Promemoria: solo il regime <b>ordinario</b> sulla casa di Frascati genera una vera IRPEF — è lì che scuola, sport, spese mediche e premi assicurativi trovano capienza.</span>
          <button onClick={()=>setBannerClosed(true)}>✕</button>
        </div>
      )}

      {person==='ilaria' && tab==='riepilogo' && <RiepilogoIlaria state={state} />}
      {person==='ilaria' && tab==='casa' && <Casa state={state} mutate={mutate} />}
      {person==='ilaria' && tab==='attivita' && <Attivita state={state} mutate={mutate} person="ilaria" />}
      {person==='ilaria' && tab==='previdenza' && <Previdenza state={state} mutate={mutate} />}
      {person==='ilaria' && tab==='figli' && <Figli state={state} mutate={mutate} />}
      {person==='ilaria' && tab==='acconti' && <Acconti state={state} mutate={mutate} person="ilaria" />}

      {person==='damiano' && tab==='riepilogo' && <RiepilogoDamiano state={state} />}
      {person==='damiano' && tab==='attivita' && <Attivita state={state} mutate={mutate} person="damiano" />}
      {person==='damiano' && tab==='acconti' && <Acconti state={state} mutate={mutate} person="damiano" />}

      {settingsOpen && <Settings state={state} mutate={mutate} />}
    </div>
  );
}

function Ledger({ rows }) {
  return (
    <div className="ledger">
      {rows.map((r,i) => (
        <div key={i} className={'ledger-row'+(r.total?' total':'')}>
          <span className="lbl">{r.label}</span>
          <span className={'val '+(r.cls||'')}>{r.value}</span>
        </div>
      ))}
    </div>
  );
}

function RiepilogoIlaria({ state }) {
  const r = calcRiepilogoIlaria(state);
  const regime = state.ilaria.casa.regime;
  const regimeLabel = regime==='ordinario' ? 'Ordinario (genera IRPEF)' : (regime==='cedolareStd' ? 'Cedolare secca 21%' : 'Cedolare secca concordata 10%');
  const impostaAffitto = regime==='cedolareStd' ? r.casa.cedStd : (regime==='cedolareConc' ? r.casa.cedConc : r.irpef.totaleDaVersare);

  return (
    <>
      <div className="fx-card">
        <div className="eyebrow">Panoramica</div>
        <h2>Ilaria — quadro d'insieme</h2>
        <div className="hero-row">
          <div className="hero-num"><div className="k">Imposta sostitutiva (attività)</div><div className="n">{fmtE2(r.forf.imposta)}</div></div>
          <div className="hero-num"><div className="k">Imposta su casa ({regimeLabel})</div><div className="n">{fmtE2(impostaAffitto)}</div></div>
          <div className="hero-num"><div className="k">Detrazioni disponibili</div><div className="n">{fmtE2(r.irpef.det.detrazione)}</div></div>
          <div className="hero-num"><div className="k">Detrazioni perse</div><div className="n" style={{color: r.irpef.detrazioniPerse>0 ? 'var(--red)':'var(--green)'}}>{fmtE2(r.irpef.detrazioniPerse)}</div></div>
        </div>
        <div className="desc" style={{marginTop:10}}>
          {regime==='ordinario'
            ? "La casa è in regime ordinario: scuola, sport, spese mediche e premi assicurativi vengono scaricati qui, fino a capienza dell'IRPEF generata dall'affitto."
            : "⚠ Con la cedolare secca l'affitto non genera IRPEF: tutte le detrazioni per i figli restano inutilizzate."}
        </div>
      </div>

      <div className="fx-card">
        <div className="eyebrow">Cascata fiscale — Regime ordinario casa</div>
        <h2>Come si forma l'imposta</h2>
        <Ledger rows={[
          {label:'Canone annuo', value:fmtE2(r.casa.canoneAnnuo)},
          {label:`Reddito fondiario (− ${state.fiscoSettings.deduzioneFondiaria}% forfettario)`, value:fmtE2(r.casa.imponibileFondiario)},
          {label:'Deduzioni previdenza complementare (pagate da Ilaria)', value:'− '+fmtE2(r.irpef.deduzioni)},
          {label:'Imponibile IRPEF', value:fmtE2(r.irpef.imponibileIrpef)},
          {label:'IRPEF lorda (scaglioni)', value:fmtE2(r.irpef.irpefLorda)},
          {label:'Addizionali regionale + comunale', value:fmtE2(r.irpef.addizionali)},
          {label:'Detrazioni utilizzate', value:'− '+fmtE2(r.irpef.detrazioniUsate), cls:'good'},
          ...(r.irpef.detrazioniPerse>0 ? [{label:'Detrazioni eccedenti non capienti', value:fmtE2(r.irpef.detrazioniPerse), cls:'bad'}] : []),
          {label:'Totale da versare (regime ordinario)', value:fmtE2(r.irpef.totaleDaVersare), total:true},
        ]} />
      </div>

      <div className="fx-card">
        <div className="eyebrow">Attività professionale</div>
        <h2>Fisioterapista — forfettario</h2>
        <Ledger rows={[
          {label:'Fatturato', value:fmtE2(state.ilaria.attivita.fatturato)},
          {label:`Reddito lordo (coeff. ${state.ilaria.attivita.coeff}%)`, value:fmtE2(r.forf.redditoLordo)},
          {label:'Contributi previdenziali dedotti', value:'− '+fmtE2(r.forf.contributiDeducibili)},
          {label:'Imponibile netto', value:fmtE2(r.forf.imponibileNetto)},
          {label:`Imposta sostitutiva (${state.ilaria.attivita.aliquota}%)`, value:fmtE2(r.forf.imposta), total:true},
          {label:'Marche da bollo', value:fmtE2(r.forf.bolloTotale)},
        ]} />
        <div className="helptext">Nel forfettario incidono solo: contributi previdenziali (dedotti), bollo 2€/fattura, e la cassa 4% (esclusa dal fatturato imponibile, versata a parte — un pass-through, non una vera detrazione).</div>
      </div>
    </>
  );
}

function RiepilogoDamiano({ state }) {
  const forf = calcForfettario(state.damiano.attivita, state.fiscoSettings);
  return (
    <>
      <div className="fx-card">
        <div className="eyebrow">Panoramica</div>
        <h2>Damiano — quadro d'insieme</h2>
        <div className="hero-row">
          <div className="hero-num"><div className="k">Fatturato</div><div className="n">{fmtE2(state.damiano.attivita.fatturato)}</div></div>
          <div className="hero-num"><div className="k">Imponibile netto</div><div className="n">{fmtE2(forf.imponibileNetto)}</div></div>
          <div className="hero-num"><div className="k">Imposta sostitutiva</div><div className="n">{fmtE2(forf.imposta)}</div></div>
        </div>
        <div className="desc" style={{marginTop:10}}>Essendo forfettario, Damiano non ha IRPEF ordinaria: nessuna detrazione personale trova capienza sui suoi redditi. Per questo le detrazioni familiari sono attribuite a Ilaria.</div>
      </div>
      <div className="fx-card">
        <div className="eyebrow">Attività professionale</div>
        <h2>Ingegnere — forfettario</h2>
        <Ledger rows={[
          {label:`Reddito lordo (coeff. ${state.damiano.attivita.coeff}%)`, value:fmtE2(forf.redditoLordo)},
          {label:'Contributi previdenziali dedotti (Inarcassa)', value:'− '+fmtE2(forf.contributiDeducibili)},
          {label:'Imponibile netto', value:fmtE2(forf.imponibileNetto)},
          {label:`Imposta sostitutiva (${state.damiano.attivita.aliquota}%)`, value:fmtE2(forf.imposta), total:true},
          {label:'Marche da bollo', value:fmtE2(forf.bolloTotale)},
        ]} />
      </div>
    </>
  );
}

function Casa({ state, mutate }) {
  const c = state.ilaria.casa;
  const r = calcCasa(state.ilaria, state.fiscoSettings);
  const full = calcRiepilogoIlaria(state);
  const set = (k,v) => mutate(s => { s.ilaria.casa[k] = v; });
  const setSp = (k,v) => mutate(s => { s.ilaria.speseCasa[k] = v; });

  return (
    <>
      <div className="fx-card">
        <div className="eyebrow">Casa di Frascati</div>
        <h2>Affitto — dati e regime</h2>
        <div className="fx-grid">
          <div className="fx-field"><label>Canone mensile (€)</label><input type="number" value={c.canoneMensile} onChange={e=>set('canoneMensile', parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field"><label>Mesi affittati nell'anno</label><input type="number" value={c.mesiAffitto} onChange={e=>set('mesiAffitto', parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field">
            <label>Regime scelto</label>
            <select value={c.regime} onChange={e=>set('regime', e.target.value)}>
              <option value="ordinario">Tassazione ordinaria (genera IRPEF)</option>
              <option value="cedolareStd">Cedolare secca standard ({state.fiscoSettings.cedolareStd}%)</option>
              <option value="cedolareConc">Cedolare secca concordata ({state.fiscoSettings.cedolareConcordata}%)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="fx-card">
        <div className="eyebrow">Confronto scenari</div>
        <h2>Quale regime conviene?</h2>
        <div className="table-wrap"><div className="table-scroll">
        <table className="fx-table">
          <thead><tr><th>Scenario</th><th>Imposta sull'affitto</th><th>Detrazioni figli utilizzabili</th><th>Totale netto stimato</th></tr></thead>
          <tbody>
            <tr><td>Cedolare secca {state.fiscoSettings.cedolareStd}%</td><td>{fmtE2(r.cedStd)}</td><td className="val bad">{fmtE2(0)}</td><td>{fmtE2(r.cedStd)}</td></tr>
            <tr><td>Cedolare concordata {state.fiscoSettings.cedolareConcordata}%</td><td>{fmtE2(r.cedConc)}</td><td className="val bad">{fmtE2(0)}</td><td>{fmtE2(r.cedConc)}</td></tr>
            <tr><td>Tassazione ordinaria</td><td>{fmtE2(full.irpef.irpefLorda + full.irpef.addizionali)}</td><td className="val good">{fmtE2(full.irpef.detrazioniUsate)}</td><td><b>{fmtE2(full.irpef.totaleDaVersare)}</b></td></tr>
          </tbody>
        </table>
        </div></div>
        <div className="helptext">Il confronto usa le spese scuola/sport/mediche/premi già inserite nelle rispettive sezioni.</div>
      </div>

      <div className="fx-card">
        <div className="eyebrow">Spese sulla casa</div>
        <h2>Manutenzioni e assicurazioni</h2>
        <div className="desc">Nota: queste spese <b>non</b> si deducono dal reddito da locazione (che usa solo l'abbattimento forfettario del {state.fiscoSettings.deduzioneFondiaria}%). Solo la quota "eventi calamitosi" dell'assicurazione casa è detraibile come onere personale.</div>
        <div className="fx-grid">
          <div className="fx-field"><label>Manutenzione pompa di calore (€/anno)</label><input type="number" value={state.ilaria.speseCasa.pompaCalore} onChange={e=>setSp('pompaCalore', parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field"><label>Manutenzione addolcitore (€/anno)</label><input type="number" value={state.ilaria.speseCasa.addolcitore} onChange={e=>setSp('addolcitore', parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field"><label>Assicurazione condominiale (€/anno)</label><input type="number" value={state.ilaria.speseCasa.assCondominio} onChange={e=>setSp('assCondominio', parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field"><label>Assicurazione casa — premio totale (€/anno)</label><input type="number" value={state.ilaria.speseCasa.assCasa} onChange={e=>setSp('assCasa', parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field"><label>...di cui quota "eventi calamitosi" (€/anno)</label><input type="number" value={state.ilaria.speseCasa.assCasaQuotaCalamita} onChange={e=>setSp('assCasaQuotaCalamita', parseFloat(e.target.value)||0)} /></div>
        </div>
        <span className={'pill '+(state.ilaria.speseCasa.assCasaQuotaCalamita>0?'ok':'no')}>quota calamità detraibile 19%, senza tetto</span>
      </div>
    </>
  );
}

function Attivita({ state, mutate, person }) {
  const a = state[person].attivita;
  const forf = calcForfettario(a, state.fiscoSettings);
  const label = person==='ilaria' ? 'Fisioterapista' : 'Ingegnere';
  const cassa = person==='ilaria' ? 'Cassa/Gestione separata' : 'Inarcassa';
  const set = (k,v) => mutate(s => { s[person].attivita[k] = v; });

  return (
    <div className="fx-card">
      <div className="eyebrow">{label} — regime forfettario</div>
      <h2>Dati attività</h2>
      <div className="fx-grid">
        <div className="fx-field"><label>Fatturato annuo (€)</label><input type="number" value={a.fatturato} onChange={e=>set('fatturato', parseFloat(e.target.value)||0)} /></div>
        <div className="fx-field"><label>Coefficiente redditività (%)</label><input type="number" value={a.coeff} onChange={e=>set('coeff', parseFloat(e.target.value)||0)} /></div>
        <div className="fx-field">
          <label>Aliquota sostitutiva</label>
          <select value={a.aliquota} onChange={e=>set('aliquota', parseFloat(e.target.value))}>
            <option value={state.fiscoSettings.aliquotaOrdinaria}>Ordinaria ({state.fiscoSettings.aliquotaOrdinaria}%)</option>
            <option value={state.fiscoSettings.aliquotaStartup}>Start-up primi 5 anni ({state.fiscoSettings.aliquotaStartup}%)</option>
          </select>
        </div>
        <div className="fx-field"><label>Contributi previdenziali versati — {cassa} (€)</label><input type="number" value={a.contributiVersati} onChange={e=>set('contributiVersati', parseFloat(e.target.value)||0)} /></div>
        <div className="fx-field"><label>N° fatture &gt; {state.fiscoSettings.sogliaBollo}€ (bollo)</label><input type="number" value={a.numFattureBollo} onChange={e=>set('numFattureBollo', parseFloat(e.target.value)||0)} /></div>
      </div>
      <Ledger rows={[
        {label:'Reddito lordo', value:fmtE2(forf.redditoLordo)},
        {label:'Contributi dedotti', value:'− '+fmtE2(forf.contributiDeducibili)},
        {label:'Imponibile netto', value:fmtE2(forf.imponibileNetto)},
        {label:'Imposta sostitutiva', value:fmtE2(forf.imposta), total:true},
        {label:'Marche da bollo', value:fmtE2(forf.bolloTotale)},
      ]} />
      <div className="helptext">La rivalsa cassa 4% (se applicabile) è esclusa dal fatturato imponibile e versata a parte: non incide su questo calcolo.</div>
    </div>
  );
}

function Previdenza({ state, mutate }) {
  const p = state.ilaria.previdenza;
  const setField = (key, field, value) => mutate(s => { s.ilaria.previdenza[key][field] = value; });

  function Row({ fieldKey, titleLabel }) {
    const f = p[fieldKey];
    const val = f.versamento !== undefined ? f.versamento : f.premio;
    const valKey = f.versamento !== undefined ? 'versamento' : 'premio';
    return (
      <div className="fx-card">
        <div className="eyebrow">{titleLabel}</div>
        <div className="fx-grid">
          <div className="fx-field"><label>Versamento annuo (€)</label><input type="number" value={val} onChange={e=>setField(fieldKey, valKey, parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field">
            <label>Tipologia fiscale</label>
            <select value={f.tipo} onChange={e=>setField(fieldKey,'tipo',e.target.value)}>
              <option value="previdenza">Previdenza complementare (deducibile)</option>
              <option value="polizza_rischio">Polizza con componente rischio (detraibile 19%, tetto 530€)</option>
              <option value="risparmio">Puro risparmio/investimento (nessun beneficio fiscale)</option>
            </select>
          </div>
          <div className="fx-field">
            <label>Pagato/intestato a</label>
            <select value={f.pagatoDa} onChange={e=>setField(fieldKey,'pagatoDa',e.target.value)}>
              <option value="ilaria">Ilaria</option>
              <option value="damiano">Damiano</option>
            </select>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fx-card">
        <div className="desc">Sia Ilaria (se in cedolare secca) sia Damiano (forfettario) non hanno IRPEF ordinaria propria. L'unica capienza disponibile in famiglia è quella generata dall'affitto in regime ordinario di Ilaria. Ecco perché conviene che questi versamenti risultino pagati da lei.</div>
      </div>
      <Row fieldKey="fondoPensioneInps" titleLabel="Fondo pensione INPS (Ilaria)" />
      <div className="fx-card">
        <div className="eyebrow">Polizza vita Mediolanum</div>
        <div className="fx-grid">
          <div className="fx-field"><label>Premio annuo (€)</label><input type="number" value={p.polizzaMediolanum.premio} onChange={e=>setField('polizzaMediolanum','premio',parseFloat(e.target.value)||0)} /></div>
          <div className="fx-field" style={{alignSelf:'end'}}>
            <label className="checkbox-row"><input type="checkbox" checked={p.polizzaMediolanum.rischioMorte} onChange={e=>setField('polizzaMediolanum','rischioMorte',e.target.checked)} /> Copre rischio morte/invalidità permanente ≥5%</label>
          </div>
        </div>
        <div className="helptext">Se non spunti la casella, la polizza è considerata puro risparmio: nessuna detrazione (frequente nelle polizze a contenuto finanziario — verifica il contratto).</div>
      </div>
      <Row fieldKey="fondoBimbo1" titleLabel="Fondo assicurativo — Figlio/a 1 (100€/mese ≈ 1.200€/anno)" />
      <Row fieldKey="fondoBimbo2" titleLabel="Fondo assicurativo — Figlio/a 2 (100€/mese ≈ 1.200€/anno)" />
    </>
  );
}

function Figli({ state, mutate }) {
  const det = calcDetrazioniFamiglia(state.ilaria, state.fiscoSettings);
  const setFiglio = (i,k,v) => mutate(s => { s.ilaria.figli[i][k] = v; });
  const addFiglio = () => mutate(s => { s.ilaria.figli.push({nome:'Nuovo figlio', eta:0, scuola:0, sport:0}); });
  const rmFiglio = (i) => mutate(s => { s.ilaria.figli.splice(i,1); });

  return (
    <>
      <div className="fx-card">
        <div className="eyebrow">Figli a carico — attribuiti al 100% a Ilaria</div>
        <h2>Scuola e sport</h2>
        <div className="desc">Tetto scuola: {fmtE2(state.fiscoSettings.detrScuolaTetto)}/figlio · tetto sport: {fmtE2(state.fiscoSettings.detrSportTetto)}/figlio · detrazione {state.fiscoSettings.detrPercentuale}%.</div>
        {state.ilaria.figli.map((f,i) => (
          <div className="item-row" key={i}>
            <div className="fx-field"><label>Nome</label><input type="text" value={f.nome} onChange={e=>setFiglio(i,'nome',e.target.value)} /></div>
            <div className="fx-field"><label>Età</label><input type="number" value={f.eta} onChange={e=>setFiglio(i,'eta',parseFloat(e.target.value)||0)} /></div>
            <div className="fx-field"><label>Spese scuola (€/anno)</label><input type="number" value={f.scuola} onChange={e=>setFiglio(i,'scuola',parseFloat(e.target.value)||0)} /></div>
            <div className="fx-field"><label>Spese sport (€/anno)</label><input type="number" value={f.sport} onChange={e=>setFiglio(i,'sport',parseFloat(e.target.value)||0)} /></div>
            <div><button className="btn-del" onClick={()=>rmFiglio(i)}>&times;</button></div>
          </div>
        ))}
        <div className="small-btn-row"><button className="btn btn-ghost" onClick={addFiglio}>+ aggiungi figlio</button></div>
      </div>

      <div className="fx-card">
        <div className="eyebrow">Spese mediche famiglia</div>
        <h2>Medicine e cure dei bimbi (e non solo)</h2>
        <div className="fx-field"><label>Totale spese mediche annue (€) — franchigia {state.fiscoSettings.franchigiaMediche}€</label>
          <input type="number" value={state.ilaria.speseMedicheFamiglia} onChange={e=>mutate(s=>{ s.ilaria.speseMedicheFamiglia = parseFloat(e.target.value)||0; })} />
        </div>
        <div className="helptext">La franchigia è unica per l'intero nucleo, non per figlio. Oltre la franchigia, detrazione 19% senza tetto massimo.</div>
      </div>

      <div className="fx-card">
        <div className="eyebrow">Riepilogo detrazioni</div>
        <Ledger rows={[
          {label:'Scuola (capped)', value:fmtE2(det.scuola)},
          {label:'Sport (capped)', value:fmtE2(det.sport)},
          {label:'Mediche (oltre franchigia)', value:fmtE2(det.mediche)},
          {label:`Premi vita/infortuni ammessi (tetto ${fmtE2(state.fiscoSettings.tettoPremiVita)})`, value:fmtE2(det.premiAmmessi)},
          {label:'Detrazione totale (19% sulla base)', value:fmtE2(det.detrazione), total:true, cls:'good'},
        ]} />
      </div>
    </>
  );
}

function Acconti({ state, mutate, person }) {
  const a = state[person].acconti;
  const prec = a.impostaAnnoPrec||0, stim = a.impostaStimataAnno||0;
  const soglia = state.fiscoSettings.sogliaAcconto;
  let acc1=0, acc2=0;
  if (stim > soglia) { acc1 = stim*0.4; acc2 = stim*0.6; }
  const totaleGiugno = prec + acc1;

  let impostaSuggerita = 0;
  if (person==='ilaria') { const r = calcRiepilogoIlaria(state); impostaSuggerita = r.forf.imposta + r.irpef.totaleDaVersare; }
  else { impostaSuggerita = calcForfettario(state.damiano.attivita, state.fiscoSettings).imposta; }

  const set = (k,v) => mutate(s => { s[person].acconti[k] = v; });

  return (
    <div className="fx-card">
      <div className="eyebrow">Scadenzario — sostituisce lo schema Excel</div>
      <h2>Saldo e acconti — {person==='ilaria'?'Ilaria':'Damiano'}</h2>
      <div className="fx-grid">
        <div className="fx-field"><label>Imposta dovuta anno precedente — saldo (€)</label><input type="number" value={prec} onChange={e=>set('impostaAnnoPrec', parseFloat(e.target.value)||0)} /></div>
        <div className="fx-field"><label>Imposta stimata anno corrente (€)</label><input type="number" value={stim} onChange={e=>set('impostaStimataAnno', parseFloat(e.target.value)||0)} /></div>
      </div>
      <div className="small-btn-row"><button className="btn btn-ghost" onClick={()=>set('impostaStimataAnno', impostaSuggerita)}>↻ usa stima calcolata ({fmtE2(impostaSuggerita)})</button></div>
      <div className="helptext">Se l'imposta stimata è ≤ {soglia}€ non è dovuto acconto: versamento unico. Sopra soglia: 40% entro il 30/06, 60% entro il 30/11.</div>
      <div className="table-wrap"><div className="table-scroll">
      <table className="fx-table" style={{marginTop:14}}>
        <thead><tr><th>Scadenza</th><th>Voce</th><th>Importo</th></tr></thead>
        <tbody>
          <tr><td>30 giugno</td><td>Saldo anno precedente</td><td>{fmtE2(prec)}</td></tr>
          <tr><td>30 giugno</td><td>1° acconto anno corrente (40%)</td><td>{fmtE2(acc1)}</td></tr>
          <tr><td><b>Totale 30/06</b></td><td></td><td><b>{fmtE2(totaleGiugno)}</b></td></tr>
          <tr><td>30 novembre</td><td>2° acconto anno corrente (60%)</td><td>{fmtE2(acc2)}</td></tr>
        </tbody>
      </table>
      </div></div>
    </div>
  );
}

function Settings({ state, mutate }) {
  const s = state.fiscoSettings;
  const set = (k,v) => mutate(st => { st.fiscoSettings[k] = v; });
  const fields = [
    ['coeffForfettario','Coefficiente redditività forfettario (%)'],
    ['aliquotaOrdinaria','Aliquota sostitutiva ordinaria (%)'],
    ['aliquotaStartup','Aliquota start-up primi 5 anni (%)'],
    ['cedolareStd','Cedolare secca standard (%)'],
    ['cedolareConcordata','Cedolare secca concordata (%)'],
    ['deduzioneFondiaria','Deduzione forfettaria reddito fondiario (%)'],
    ['addRegionale','Addizionale regionale (%)'],
    ['addComunale','Addizionale comunale (%)'],
    ['detrScuolaTetto','Tetto detrazione scuola (€/figlio)'],
    ['detrSportTetto','Tetto detrazione sport (€/figlio)'],
    ['franchigiaMediche','Franchigia spese mediche (€)'],
    ['tettoPremiVita','Tetto premi vita/infortuni (€)'],
    ['plafondPrevidenza','Plafond previdenza complementare (€)'],
    ['bollo','Marca da bollo per fattura (€)'],
    ['sogliaBollo','Soglia fattura per bollo (€)'],
  ];
  return (
    <div className="fx-card settings-panel open">
      <div className="eyebrow">Parametri fiscali condivisi</div>
      <h2>Impostazioni</h2>
      <div className="desc">Valori di default 2026, modificabili. Verifica sempre con un commercialista prima di usarli per la dichiarazione reale.</div>
      <div className="fx-grid">
        {fields.map(([key,label]) => (
          <div className="fx-field" key={key}>
            <label>{label}</label>
            <input type="number" step="0.01" value={s[key]} onChange={e=>set(key, parseFloat(e.target.value)||0)} />
          </div>
        ))}
      </div>
    </div>
  );
}
