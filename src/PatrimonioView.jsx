import React from 'react';
import DataTable from './DataTable.jsx';
import { PLATFORM_AREAS, PROGETTI_DEF, COLORS } from './defaultState.js';
import {
  n, pct, fmtE, fmtP, uid,
  calcImmobile, calcAsset, calcCollecto, calcProgetto, calcFrazionamento, calcNetWorth
} from './calc.js';

export default function PatrimonioView({ state, mutate, section }) {
  return (
    <div>
      {section==='dashboard' && <Dashboard state={state} />}
      {section==='cc' && <CC state={state} mutate={mutate} />}
      {section==='immobili' && <Immobili state={state} mutate={mutate} />}
      {section==='revolut' && <Platform state={state} mutate={mutate} k="revolut" title="Revolut" />}
      {section==='etoro' && <Platform state={state} mutate={mutate} k="etoro" title="eToro" />}
      {section==='collecto' && <Collecto state={state} mutate={mutate} />}
      {section==='auto' && <Auto state={state} mutate={mutate} />}
      {section==='collezioni' && <Collezioni state={state} mutate={mutate} />}
      {section==='amazon' && <Amazon state={state} mutate={mutate} />}
      {section==='progetti' && <Progetti state={state} mutate={mutate} />}
      {section==='frazionati' && <Frazionati state={state} mutate={mutate} />}
    </div>
  );
}

function Header({ title, sub }) {
  return <div className="page-header"><div className="page-title">{title}</div>{sub && <div className="page-meta">{sub}</div>}</div>;
}

function Card({ title, meta, children }) {
  return (
    <div className="card">
      <div className="card-head"><div className="card-title">{title}</div>{meta && <div className="card-meta-mono">{meta}</div>}</div>
      <div className="card-body">{children}</div>
    </div>
  );
}

/* ---------------- DASHBOARD ---------------- */

function Dashboard({ state }) {
  const { total, sections } = calcNetWorth(state);
  const ccInteressi = state.cc.reduce((s,r)=>s+n(r.interessi),0);
  const ccRicarica  = state.cc.reduce((s,r)=>s+n(r.ricarica),0);
  const revProfitto = state.revolut.reduce((s,r)=>s+calcAsset(r).profitto,0);
  const etoProfitto = state.etoro.reduce((s,r)=>s+calcAsset(r).profitto,0);

  const kpis = [
    { label:'Patrimonio totale', val:fmtE(total) },
    { label:'Conti & Liquidità', val:fmtE(sections.cc), sub:'Interessi: '+fmtE(ccInteressi) },
    { label:'Immobili (quote)', val:fmtE(sections.immobili), cls: sections.immobili>=0?'pos':'neg' },
    { label:'Investimenti', val:fmtE(sections.revolut+sections.etoro+sections.collecto), sub:'Revolut+eToro+Collecto' },
    { label:'Profitto Revolut', val:fmtE(revProfitto), cls:revProfitto>=0?'pos':'neg' },
    { label:'Profitto eToro', val:fmtE(etoProfitto), cls:etoProfitto>=0?'pos':'neg' },
    { label:'Ricarica mensile', val:fmtE(ccRicarica), sub:'Conti attivi' },
    { label:'Progetti', val:fmtE(sections.progetti), cls: sections.progetti>=0?'pos':'neg', sub:'Quote nette' },
  ];

  const catLabels = { cc:'Conti & Assicurazioni', immobili:'Immobili', revolut:'Revolut', etoro:'eToro', collecto:'Collecto', auto:'Auto', collezioni:'Collezioni', amazon:'Amazon', progetti:'Progetti', frazionati:'Inv. Condivisi' };
  const entries = Object.entries(sections).filter(([,v])=>v!==0).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const maxVal = Math.max(...entries.map(([,v])=>Math.abs(v)),1);

  return (
    <div>
      <Header title="Panoramica Patrimonio" sub={new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} />
      <div className="dash-grid">
        {kpis.map((k,i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-label">{k.label}</div>
            <div className={'kpi-val '+(k.cls||'')}>{k.val}</div>
            {k.sub && <div className="kpi-sub">{k.sub}</div>}
          </div>
        ))}
      </div>
      <div className="comp-bar-container">
        <div className="page-meta" style={{marginBottom:12}}>Composizione per categoria</div>
        {entries.map(([k,v],i) => {
          const w = Math.max(2,(Math.abs(v)/maxVal)*100);
          const col = v<0 ? '#B85C4A' : COLORS[i%COLORS.length];
          return (
            <div className="comp-row" key={k}>
              <div className="comp-name">{catLabels[k]||k}</div>
              <div className="comp-track"><div className="comp-fill" style={{width:w+'%',background:col}}></div></div>
              <div className="comp-amount" style={{color: v<0?'var(--red)':'var(--cream)'}}>{fmtE(v)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- CONTI & ASSICURAZIONI ---------------- */

function CC({ state, mutate }) {
  const totTotale = state.cc.reduce((s,r)=>s+n(r.totale),0);
  const totRicarica = state.cc.reduce((s,r)=>s+n(r.ricarica),0);
  return (
    <div>
      <Header title="Conti & Assicurazioni" />
      <Card title="Conti, Fondi & Assicurazioni" meta={`Totale: ${fmtE(totTotale)} · Ricarica mensile: ${fmtE(totRicarica)}`}>
        <DataTable
          columns={[
            {key:'banca',label:'Banca',type:'text'},
            {key:'tipo',label:'Tipo',type:'text'},
            {key:'intestato',label:'Intestato',type:'text'},
            {key:'totale',label:'Totale',type:'number'},
            {key:'ricarica',label:'Ricarica mensile',type:'number'},
            {key:'interessi',label:'Interessi',type:'number'},
          ]}
          computed={[{label:'Rendimento %', get:r=>fmtP(n(r.interessi)?pct(n(r.interessi),n(r.totale)):0)}]}
          rows={state.cc}
          onChange={(i,k,v)=>mutate(s=>{ s.cc[i][k]=v; })}
          onDelete={(i)=>mutate(s=>{ s.cc.splice(i,1); })}
          onAdd={()=>mutate(s=>{ s.cc.push({banca:'',tipo:'',intestato:'',totale:0,ricarica:0,interessi:0}); })}
          addLabel="Aggiungi conto"
        />
      </Card>
    </div>
  );
}

/* ---------------- IMMOBILI ---------------- */

function Immobili({ state, mutate }) {
  return (
    <div>
      <Header title="Immobili" />
      <Card title="Immobili da vendita">
        <DataTable
          columns={[
            {key:'nome',label:'Immobile',type:'text'},
            {key:'entrate',label:'Entrate',type:'number'},
            {key:'uscite',label:'Uscite',type:'number'},
            {key:'tasse',label:'Tasse',type:'number'},
            {key:'quota',label:'Quota',type:'number'},
          ]}
          computed={[{label:'Rendimento', get:r=>fmtP(pct(n(r.entrate)-n(r.uscite)-n(r.tasse), n(r.entrate))), cls:r=>(n(r.entrate)-n(r.uscite)-n(r.tasse))>=0?'gain':'loss'}]}
          rows={state.immobiliVendita}
          onChange={(i,k,v)=>mutate(s=>{ s.immobiliVendita[i][k]=v; })}
          onDelete={(i)=>mutate(s=>{ s.immobiliVendita.splice(i,1); })}
          onAdd={()=>mutate(s=>{ s.immobiliVendita.push({nome:'',entrate:0,uscite:0,tasse:0,quota:0}); })}
          addLabel="Aggiungi immobile"
        />
      </Card>

      {[['immobiliNeve','Immobili Neve','C/C Neve'],['immobiliIove','Immobili Iove','C/C Iove']].map(([key,title,ccLabel]) => {
        const totQuota = state[key].reduce((s,r)=>s+calcImmobile(r).quota,0);
        return (
          <Card title={title} key={key}>
            <DataTable
              columns={[
                {key:'nome',label:'Immobile',type:'text'},
                {key:'entrate1',label:'Entrate1',type:'number'},
                {key:'entrate2',label:'Entrate2',type:'number'},
                {key:'uscite1',label:'Uscite1',type:'number'},
                {key:'uscite2',label:'Uscite2',type:'number'},
              ]}
              computed={[
                {label:'Guadagno', get:r=>fmtE(calcImmobile(r).guadagno), cls:r=>calcImmobile(r).guadagno>=0?'gain':'loss'},
                {label:'Tasse 30%', get:r=>fmtE(calcImmobile(r).tasse)},
                {label:'Utile 70%', get:r=>fmtE(calcImmobile(r).utile), cls:r=>calcImmobile(r).utile>=0?'gain':'loss'},
                {label:'Quota 95%', get:r=>fmtE(calcImmobile(r).quota)},
              ]}
              rows={state[key]}
              onChange={(i,k,v)=>mutate(s=>{ s[key][i][k]=v; })}
              onDelete={(i)=>mutate(s=>{ s[key].splice(i,1); })}
              onAdd={()=>mutate(s=>{ s[key].push({nome:'',entrate1:0,entrate2:0,uscite1:0,uscite2:0}); })}
              addLabel="Aggiungi voce"
            />
            <div className="cc-total-row"><span>{ccLabel}:</span><strong style={{color:'var(--green)'}}>{fmtE(totQuota)}</strong></div>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------- PIATTAFORME (Revolut / eToro) ---------------- */

function Platform({ state, mutate, k, title }) {
  const rows = state[k];
  const totCapitale = rows.reduce((s,r)=>s+n(r.capitaleVersato),0);
  const totValore   = rows.reduce((s,r)=>s+n(r.valoreAttuale),0);
  const totProfitto = totValore - totCapitale;
  const totImposta  = rows.reduce((s,r)=>s+calcAsset(r).imposta,0);

  return (
    <div>
      <Header title={title} />
      <div className="dash-grid" style={{marginBottom:16}}>
        <div className="kpi-card"><div className="kpi-label">Capitale versato</div><div className="kpi-val">{fmtE(totCapitale)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Valore attuale</div><div className="kpi-val">{fmtE(totValore)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Profitto/Perdita</div><div className={'kpi-val '+(totProfitto>=0?'pos':'neg')}>{fmtE(totProfitto)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Imposta se liquidato oggi</div><div className="kpi-val">{fmtE(totImposta)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Netto se liquidato oggi</div><div className={'kpi-val '+((totValore-totImposta)>=totCapitale?'pos':'neg')}>{fmtE(totValore-totImposta)}</div></div>
      </div>
      <div className="note-shared">Aliquota 26% di default (12,5% per i titoli di Stato — modificala riga per riga). L'imposta è dovuta solo alla vendita: qui è solo una simulazione.</div>

      {PLATFORM_AREAS.map(area => {
        const globalIndexes = rows.map((r,gi)=>({r,gi})).filter(x=>x.r.area===area);
        return (
          <Card title={area} key={area}>
            <DataTable
              columns={[
                {key:'asset',label:'Asset',type:'text'},
                {key:'piattaforma',label:'Piattaforma',type:'text'},
                {key:'capitaleVersato',label:'Capitale versato',type:'number'},
                {key:'valoreAttuale',label:'Valore attuale',type:'number'},
                {key:'aliquota',label:'Aliquota %',type:'number'},
              ]}
              computed={[
                {label:'Profitto/Perdita', get:r=>fmtE(calcAsset(r).profitto), cls:r=>calcAsset(r).profitto>=0?'gain':'loss'},
                {label:'Imposta', get:r=>fmtE(calcAsset(r).imposta)},
                {label:'Netto', get:r=>fmtE(calcAsset(r).netto), cls:r=>calcAsset(r).netto>=n(r.capitaleVersato)?'gain':'loss'},
              ]}
              rows={globalIndexes.map(x=>x.r)}
              onChange={(localI,key2,v)=>{ const gi = globalIndexes[localI].gi; mutate(s=>{ s[k][gi][key2]=v; }); }}
              onDelete={(localI)=>{ const gi = globalIndexes[localI].gi; mutate(s=>{ s[k].splice(gi,1); }); }}
              onAdd={()=>mutate(s=>{ s[k].push({area, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26}); })}
              addLabel="Aggiungi asset"
            />
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------- COLLECTO ---------------- */

function Collecto({ state, mutate }) {
  const totCap = state.collecto.reduce((s,r)=>s+n(r.capitaleVersato),0);
  const totVal = state.collecto.reduce((s,r)=>s+n(r.valoreAttuale),0);
  const totPlus = totVal - totCap;
  const totTasse = state.collecto.reduce((s,r)=>s+calcCollecto(r).tasse,0);
  const totFin = totPlus - totTasse;
  return (
    <div>
      <Header title="Collecto" />
      <div className="dash-grid" style={{marginBottom:16}}>
        <div className="kpi-card"><div className="kpi-label">Totale investito</div><div className="kpi-val">{fmtE(totCap)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Portafoglio attuale</div><div className="kpi-val">{fmtE(totVal)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Plusvalenza</div><div className={'kpi-val '+(totPlus>=0?'pos':'neg')}>{fmtE(totPlus)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Tasse</div><div className="kpi-val">{fmtE(totTasse)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Guadagno finale</div><div className={'kpi-val '+(totFin>=0?'pos':'neg')}>{fmtE(totFin)}</div></div>
      </div>
      <Card title="Oggetti Collecto">
        <DataTable
          columns={[
            {key:'oggetto',label:'Oggetto',type:'text'},
            {key:'capitaleVersato',label:'Capitale versato',type:'number'},
            {key:'valoreAttuale',label:'Valore attuale',type:'number'},
            {key:'aliquota',label:'Aliquota %',type:'number'},
          ]}
          computed={[
            {label:'Plusvalenza', get:r=>fmtE(calcCollecto(r).plusvalenza), cls:r=>calcCollecto(r).plusvalenza>=0?'gain':'loss'},
            {label:'Tasse', get:r=>fmtE(calcCollecto(r).tasse)},
            {label:'Guadagno finale', get:r=>fmtE(calcCollecto(r).guadagnoFinale), cls:r=>calcCollecto(r).guadagnoFinale>=0?'gain':'loss'},
            {label:'Rendimento', get:r=>fmtP(calcCollecto(r).rend), cls:r=>calcCollecto(r).rend>=0?'gain':'loss'},
          ]}
          rows={state.collecto}
          onChange={(i,k,v)=>mutate(s=>{ s.collecto[i][k]=v; })}
          onDelete={(i)=>mutate(s=>{ s.collecto.splice(i,1); })}
          onAdd={()=>mutate(s=>{ s.collecto.push({oggetto:'',capitaleVersato:0,valoreAttuale:0,aliquota:26}); })}
          addLabel="Aggiungi oggetto"
        />
      </Card>
    </div>
  );
}

/* ---------------- AUTO ---------------- */

function Auto({ state, mutate }) {
  return (
    <div>
      <Header title="Auto" />
      <Card title="Parco auto">
        <DataTable
          columns={[{key:'nome',label:'Auto',type:'text'},{key:'valore',label:'Valore',type:'number'},{key:'speseAnnuali',label:'Spese annuali',type:'number'}]}
          rows={state.auto}
          onChange={(i,k,v)=>mutate(s=>{ s.auto[i][k]=v; })}
          onDelete={(i)=>mutate(s=>{ s.auto.splice(i,1); })}
          onAdd={()=>mutate(s=>{ s.auto.push({nome:'',valore:0,speseAnnuali:0}); })}
          addLabel="Aggiungi auto"
        />
      </Card>
    </div>
  );
}

/* ---------------- COLLEZIONI ---------------- */

function Collezioni({ state, mutate }) {
  return (
    <div>
      <Header title="Collezioni fisiche" />
      <Card title="Oggetti e collezioni">
        {state.collezioni.length===0 ? (
          <div className="empty-state">
            <div>Nessun oggetto ancora.</div>
            <button className="btn" onClick={()=>mutate(s=>{ s.collezioni.push({nome:'',valoreAcquisto:0,valoreRivendita:0}); })}>+ Aggiungi</button>
          </div>
        ) : (
          <DataTable
            columns={[{key:'nome',label:'Oggetto',type:'text'},{key:'valoreAcquisto',label:'Valore acquisto',type:'number'},{key:'valoreRivendita',label:'Valore rivendita',type:'number'}]}
            computed={[{label:'Possibile guadagno', get:r=>fmtE(n(r.valoreRivendita)-n(r.valoreAcquisto)), cls:r=>(n(r.valoreRivendita)-n(r.valoreAcquisto))>=0?'gain':'loss'}]}
            rows={state.collezioni}
            onChange={(i,k,v)=>mutate(s=>{ s.collezioni[i][k]=v; })}
            onDelete={(i)=>mutate(s=>{ s.collezioni.splice(i,1); })}
            onAdd={()=>mutate(s=>{ s.collezioni.push({nome:'',valoreAcquisto:0,valoreRivendita:0}); })}
            addLabel="Aggiungi oggetto"
          />
        )}
      </Card>
    </div>
  );
}

/* ---------------- AMAZON ---------------- */

function Amazon({ state, mutate }) {
  return (
    <div>
      <Header title="Libretti Amazon" />
      <Card title="Libretti">
        {state.amazon.length===0 ? (
          <div className="empty-state">
            <div>Nessun libretto ancora.</div>
            <button className="btn" onClick={()=>mutate(s=>{ s.amazon.push({libretto:'',entrate:0,uscite:0,pubblicita:0,tasse:0}); })}>+ Aggiungi</button>
          </div>
        ) : (
          <DataTable
            columns={[
              {key:'libretto',label:'Libretto',type:'text'},
              {key:'entrate',label:'Entrate',type:'number'},
              {key:'uscite',label:'Uscite',type:'number'},
              {key:'pubblicita',label:'Pubblicità',type:'number'},
              {key:'tasse',label:'Tasse',type:'number'},
            ]}
            computed={[
              {label:'Guadagno', get:r=>fmtE(n(r.entrate)-n(r.uscite)-n(r.pubblicita)-n(r.tasse)), cls:r=>(n(r.entrate)-n(r.uscite)-n(r.pubblicita)-n(r.tasse))>=0?'gain':'loss'},
              {label:'Rendimento', get:r=>fmtP(pct(n(r.entrate)-n(r.uscite)-n(r.pubblicita)-n(r.tasse), n(r.entrate)))},
            ]}
            rows={state.amazon}
            onChange={(i,k,v)=>mutate(s=>{ s.amazon[i][k]=v; })}
            onDelete={(i)=>mutate(s=>{ s.amazon.splice(i,1); })}
            onAdd={()=>mutate(s=>{ s.amazon.push({libretto:'',entrate:0,uscite:0,pubblicita:0,tasse:0}); })}
            addLabel="Aggiungi libretto"
          />
        )}
      </Card>
    </div>
  );
}

/* ---------------- PROGETTI ---------------- */

function Progetti({ state, mutate }) {
  return (
    <div>
      <Header title="Progetti" />
      {Object.entries(PROGETTI_DEF).map(([key,label]) => (
        <Card title={label} key={key}>
          <DataTable
            columns={[
              {key:'canale',label:'Canale',type:'text'},
              {key:'entrate',label:'Entrate',type:'number'},
              {key:'uscite',label:'Uscite',type:'number'},
              {key:'tasse',label:'Tasse',type:'number'},
              {key:'quota',label:'Quota',type:'number'},
            ]}
            computed={[
              {label:'Guadagno', get:r=>fmtE(calcProgetto(r).guadagno), cls:r=>calcProgetto(r).guadagno>=0?'gain':'loss'},
              {label:'Rendimento', get:r=>fmtP(calcProgetto(r).rend), cls:r=>calcProgetto(r).rend>=0?'gain':'loss'},
            ]}
            rows={state.progetti[key]}
            onChange={(i,k,v)=>mutate(s=>{ s.progetti[key][i][k]=v; })}
            onDelete={(i)=>mutate(s=>{ s.progetti[key].splice(i,1); })}
            onAdd={()=>mutate(s=>{ s.progetti[key].push({canale:'',entrate:0,uscite:0,tasse:0,quota:0}); })}
            addLabel="Aggiungi canale"
          />
        </Card>
      ))}
    </div>
  );
}

/* ---------------- INVESTIMENTI CONDIVISI (FRAZIONATI) ---------------- */

function Frazionati({ state, mutate }) {
  const addNew = () => mutate(s => { s.frazionati.push(blankFra()); });
  return (
    <div>
      <Header title="Investimenti Condivisi" />
      <div className="note-shared">🤝 Sezione per investimenti frazionati tra più persone (immobili, operazioni, ecc.).</div>
      {state.frazionati.length===0 ? (
        <Card title="Nessun investimento">
          <div className="empty-state">
            <div>Crea il primo investimento frazionato.</div>
            <button className="btn" onClick={addNew}>+ Aggiungi</button>
          </div>
        </Card>
      ) : (
        <>
          {state.frazionati.map((inv,idx) => <FraCard inv={inv} idx={idx} mutate={mutate} key={inv.id||idx} />)}
        </>
      )}
      <button className="btn" style={{marginTop:4}} onClick={addNew}>+ Nuovo investimento frazionato</button>
    </div>
  );
}

function blankFra() {
  return { id:uid(), nome:'Nuovo investimento', costoAcquisto:200000, commAcquistoPct:4, ivaCommPct:22, impostaRegistro:12474, impostaCatastale:100, notaio:3000, mq:100, costoRistrMq:550, pulizia:500, pratiche:2000, agenziaRivendita:0, incassiVendite:0, partecipanti:[{id:uid(),nome:'Io',percentuale:100,io:true}] };
}

function FraCard({ inv, idx, mutate }) {
  const calc = calcFrazionamento(inv);
  const set = (k,v) => mutate(s => { s.frazionati[idx][k] = v; });
  const setNome = (v) => mutate(s => { s.frazionati[idx].nome = v; });
  const removeCard = () => mutate(s => { s.frazionati.splice(idx,1); });

  const sections = [
    { label:'Acquisto', fields:[['costoAcquisto','Costo acquisto (€)'],['commAcquistoPct','Commissione agenzia (%)'],['ivaCommPct','IVA su commissione (%)'],['impostaRegistro','Imposta registro (€)'],['impostaCatastale','Imposta catastale (€)'],['notaio','Notaio (€)']] },
    { label:'Ristrutturazione & Vendita', fields:[['mq','Mq calpestabili'],['costoRistrMq','Costo ristr./mq (€)'],['pulizia','Pulizia (€)'],['pratiche','Pratiche comunali (€)'],['agenziaRivendita','Agenzia rivendita (€)'],['incassiVendite','Incassi vendite (€)']] },
  ];

  const totPct = inv.partecipanti.reduce((s,p)=>s+n(p.percentuale),0);

  const setP = (pi,k,v) => mutate(s => { s.frazionati[idx].partecipanti[pi][k] = v; });
  const addP = () => mutate(s => { s.frazionati[idx].partecipanti.push({id:uid(),nome:'',percentuale:0,io:false}); });
  const rmP = (pi) => mutate(s => { s.frazionati[idx].partecipanti.splice(pi,1); });

  return (
    <div className="card">
      <div className="fra-title-row">
        <input type="text" value={inv.nome} onChange={e=>setNome(e.target.value)} className="fra-title-input" />
        <button className="btn-del" style={{fontSize:20}} onClick={removeCard}>&times;</button>
      </div>

      {sections.map(sec => (
        <React.Fragment key={sec.label}>
          <div className="subhead">{sec.label}</div>
          <div className="fra-grid">
            {sec.fields.map(([key,lbl]) => (
              <div className="fra-field" key={key}>
                <label>{lbl}</label>
                <input type="number" step="any" value={inv[key]||0} onChange={e=>set(key, parseFloat(e.target.value)||0)} />
              </div>
            ))}
          </div>
        </React.Fragment>
      ))}

      <div className="fra-result">
        <div className="fra-res-item"><div className="label">Costo totale</div><div className="val">{fmtE(calc.totInvestimento)}</div></div>
        <div className="fra-res-item"><div className="label">Guadagno</div><div className={'val '+(calc.guadagno>=0?'gain':'loss')}>{fmtE(calc.guadagno)}</div></div>
        <div className="fra-res-item"><div className="label">Rendimento</div><div className={'val '+(calc.rend>=0?'gain':'loss')}>{fmtP(calc.rend)}</div></div>
      </div>

      <div className="subhead">Partecipanti & Quote</div>

      <div className="quota-bar">
        {inv.partecipanti.map((p,pi) => {
          const w = totPct>0 ? (n(p.percentuale)/Math.max(totPct,100))*100 : 0;
          return <div className="quota-seg" key={p.id||pi} style={{width:w+'%',background:COLORS[pi%COLORS.length]}}>{n(p.percentuale)>=8?fmtP(n(p.percentuale)):''}</div>;
        })}
        {totPct<100 && <div style={{width:(100-totPct)+'%',background:'var(--bg)'}}></div>}
      </div>
      {Math.abs(totPct-100)>0.1 && <div className="fra-warning">Le quote sommano a {fmtP(totPct)}, non a 100%.</div>}

      <DataTable
        columns={[{key:'nome',label:'Persona',type:'text'},{key:'percentuale',label:'Quota %',type:'number'}]}
        computed={[{label:'Guadagno spettante', get:p=>fmtE(calc.guadagno*(n(p.percentuale)/100)), cls:p=>calc.guadagno*(n(p.percentuale)/100)>=0?'gain':'loss'}]}
        rows={inv.partecipanti}
        onChange={(i,k,v)=>setP(i,k,v)}
        onDelete={(i)=>rmP(i)}
        onAdd={addP}
        addLabel="Aggiungi partecipante"
      />

      <div className="quota-legend">
        {inv.partecipanti.map((p,pi) => (
          <div className="q-chip" key={p.id||pi}>
            <span className="q-dot" style={{background:COLORS[pi%COLORS.length]}}></span>
            {p.nome||'(senza nome)'} · {fmtP(n(p.percentuale))}
            <label style={{marginLeft:6}}>
              <input type="checkbox" checked={!!p.io} onChange={e=>setP(pi,'io',e.target.checked)} /> Io
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
