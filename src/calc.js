export function n(v) { const x = parseFloat(v); return isNaN(x) ? 0 : x; }
export function pct(num, den) { return den ? (num/den)*100 : 0; }
export function fmtE(v) { return '€ ' + n(v).toLocaleString('it-IT',{minimumFractionDigits:0,maximumFractionDigits:0}); }
export function fmtE2(v) { return '€ ' + n(v).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2}); }
export function fmtP(v) { if(!isFinite(v)||isNaN(v)) return '—'; return n(v).toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'; }
export function uid() { return Math.random().toString(36).slice(2,9); }

/* ---------- PATRIMONIO ---------- */

export function calcImmobile(row) {
  const entrate = n(row.entrate1) + n(row.entrate2);
  const uscite  = n(row.uscite1)  + n(row.uscite2);
  const guadagno = entrate - uscite;
  const tasse   = guadagno * 0.3;
  const utile   = guadagno - tasse;
  const quota   = utile * 0.95;
  return { entrate, uscite, guadagno, tasse, utile, quota };
}

export function calcAsset(row) {
  const profitto = n(row.valoreAttuale) - n(row.capitaleVersato);
  const rend = pct(profitto, n(row.capitaleVersato));
  const aliquota = (row.aliquota!=null && row.aliquota!=='') ? n(row.aliquota) : 26;
  const imposta = profitto>0 ? profitto*aliquota/100 : 0;
  const netto = n(row.valoreAttuale) - imposta;
  return { profitto, rend, aliquota, imposta, netto };
}

export function calcCollecto(row) {
  const plusvalenza = n(row.valoreAttuale) - n(row.capitaleVersato);
  const aliquota = (row.aliquota!=null && row.aliquota!=='') ? n(row.aliquota) : 26;
  const tasse = plusvalenza > 0 ? plusvalenza * aliquota/100 : 0;
  const guadagnoFinale = plusvalenza - tasse;
  const rend = pct(plusvalenza, n(row.capitaleVersato));
  return { plusvalenza, tasse, guadagnoFinale, rend, aliquota };
}

export function calcProgetto(row) {
  const guadagno = n(row.entrate) - n(row.uscite) - n(row.tasse);
  const rend = pct(guadagno, n(row.entrate));
  return { guadagno, rend };
}

export function calcFrazionamento(inv) {
  const costoAcq = n(inv.costoAcquisto);
  const commAcq  = costoAcq * n(inv.commAcquistoPct)/100;
  const ivaComm  = commAcq * n(inv.ivaCommPct)/100;
  const totAcquisto = costoAcq + commAcq + ivaComm + n(inv.impostaRegistro) + n(inv.impostaCatastale) + n(inv.notaio);
  const costoRistr  = n(inv.mq) * n(inv.costoRistrMq);
  const totInvestimento = totAcquisto + costoRistr + n(inv.pulizia) + n(inv.pratiche) + n(inv.agenziaRivendita);
  const guadagno = n(inv.incassiVendite) - totInvestimento;
  const rend = pct(guadagno, totInvestimento);
  return { totAcquisto, costoRistr, totInvestimento, guadagno, rend };
}

export function calcNetWorth(state) {
  const sections = {};
  sections.cc = state.cc.reduce((s,r)=>s+n(r.totale),0);

  let immTot = 0;
  state.immobiliVendita.forEach(r=> immTot += n(r.quota));
  state.immobiliNeve.forEach(r=> immTot += calcImmobile(r).quota);
  state.immobiliIove.forEach(r=> immTot += calcImmobile(r).quota);
  sections.immobili = immTot;

  sections.revolut = state.revolut.reduce((s,r)=>s+n(r.valoreAttuale),0);
  sections.etoro = state.etoro.reduce((s,r)=>s+n(r.valoreAttuale),0);
  sections.collecto = state.collecto.reduce((s,r)=> s + calcCollecto(r).guadagnoFinale,0);
  sections.auto = state.auto.reduce((s,r)=>s+n(r.valore),0);
  sections.collezioni = state.collezioni.reduce((s,r)=>s+n(r.valoreRivendita||r.valoreAcquisto),0);
  sections.amazon = state.amazon.reduce((s,r)=> s+n(r.entrate)-n(r.uscite)-n(r.pubblicita)-n(r.tasse),0);
  sections.progetti = Object.values(state.progetti).flat().reduce((s,r)=>s+n(r.quota),0);
  sections.frazionati = state.frazionati.reduce((s,inv)=>{
    const { guadagno } = calcFrazionamento(inv);
    const miaPct = (inv.partecipanti||[]).reduce((x,p)=> p.io? x+n(p.percentuale): x, 0);
    return s + guadagno*(miaPct/100);
  },0);

  const total = Object.values(sections).reduce((s,v)=>s+v,0);
  return { total, sections };
}

/* ---------- FISCO ---------- */

export function calcIrpef(imponibile, brackets){
  if(imponibile<=0) return 0;
  let tax=0, prev=0;
  for(const b of brackets){
    if(imponibile>prev){
      const base = Math.min(imponibile,b.limit)-prev;
      tax += base*b.rate/100;
      prev = b.limit;
    } else break;
  }
  return tax;
}

export function calcForfettario(att, settings){
  const redditoLordo = (att.fatturato||0) * (att.coeff||settings.coeffForfettario) / 100;
  const contributiDeducibili = Math.min(att.contributiVersati||0, redditoLordo);
  const imponibileNetto = Math.max(0, redditoLordo - contributiDeducibili);
  const imposta = imponibileNetto * (att.aliquota||settings.aliquotaOrdinaria) / 100;
  const bolloTotale = (att.numFattureBollo||0) * settings.bollo;
  return {redditoLordo, contributiDeducibili, imponibileNetto, imposta, bolloTotale};
}

export function calcCasa(ilaria, settings){
  const canoneAnnuo = (ilaria.casa.canoneMensile||0) * (ilaria.casa.mesiAffitto||0);
  const cedStd = canoneAnnuo * settings.cedolareStd/100;
  const cedConc = canoneAnnuo * settings.cedolareConcordata/100;
  const imponibileFondiario = canoneAnnuo * (1 - settings.deduzioneFondiaria/100);
  return {canoneAnnuo, cedStd, cedConc, imponibileFondiario};
}

export function calcPrevidenza(ilaria){
  const p = ilaria.previdenza;
  let deduzioniIlaria = 0;
  [p.fondoPensioneInps, p.fondoBimbo1, p.fondoBimbo2].forEach(f=>{
    if(f.tipo==='previdenza' && f.pagatoDa==='ilaria') deduzioniIlaria += (f.versamento||0);
  });
  return { deduzioniIlariaRaw: deduzioniIlaria };
}

export function calcDetrazioniFamiglia(ilaria, settings){
  let scuola=0, sport=0;
  ilaria.figli.forEach(f=>{
    scuola += Math.min(f.scuola||0, settings.detrScuolaTetto);
    sport += Math.min(f.sport||0, settings.detrSportTetto);
  });
  const mediche = Math.max(0, (ilaria.speseMedicheFamiglia||0) - settings.franchigiaMediche);

  let premiTotali = 0;
  const p = ilaria.previdenza;
  if(p.polizzaMediolanum.rischioMorte) premiTotali += (p.polizzaMediolanum.premio||0);
  [p.fondoBimbo1, p.fondoBimbo2].forEach(f=>{
    if(f.tipo==='polizza_rischio') premiTotali += (f.versamento||0);
  });
  const premiAmmessi = Math.min(premiTotali, settings.tettoPremiVita);

  const baseDetraibile = scuola + sport + mediche + premiAmmessi;
  const detrazioneBase = baseDetraibile * settings.detrPercentuale/100;
  const calamita = (ilaria.speseCasa.assCasaQuotaCalamita||0) * settings.detrPercentuale/100;

  return { scuola, sport, mediche, premiAmmessi, detrazione: detrazioneBase+calamita, calamita };
}

export function calcRiepilogoIlaria(state){
  const ilaria = state.ilaria, settings = state.fiscoSettings;
  const casa = calcCasa(ilaria, settings);
  const forf = calcForfettario(ilaria.attivita, settings);

  let irpefResult;
  if(ilaria.casa.regime === 'ordinario'){
    const prev = calcPrevidenza(ilaria);
    const deduzioni = Math.min(prev.deduzioniIlariaRaw, settings.plafondPrevidenza);
    const imponibileIrpef = Math.max(0, casa.imponibileFondiario - deduzioni);
    const irpefLorda = calcIrpef(imponibileIrpef, settings.irpef);
    const addizionali = imponibileIrpef * (settings.addRegionale+settings.addComunale)/100;
    const det = calcDetrazioniFamiglia(ilaria, settings);
    const detrazioniUsate = Math.min(det.detrazione, irpefLorda);
    const detrazioniPerse = Math.max(0, det.detrazione - irpefLorda);
    const irpefNetta = Math.max(0, irpefLorda - detrazioniUsate);
    const totaleDaVersare = irpefNetta + addizionali;
    irpefResult = { imponibileIrpef, deduzioni, irpefLorda, addizionali, det, detrazioniUsate, detrazioniPerse, irpefNetta, totaleDaVersare };
  } else {
    const det = calcDetrazioniFamiglia(ilaria, settings);
    irpefResult = { imponibileIrpef:0, deduzioni:0, irpefLorda:0, addizionali:0, det, detrazioniUsate:0, detrazioniPerse:det.detrazione, irpefNetta:0, totaleDaVersare:0 };
  }
  return { casa, forf, irpef: irpefResult };
}
