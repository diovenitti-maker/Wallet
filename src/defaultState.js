export const PLATFORM_AREAS = ['AZIONI','OBBLIGAZIONI','ETF','CRIPTO','ACCUMULI','ASSICURAZIONI','MATERIE PRIME DIGITALI','MATERIE PRIME FISICHE','IMMOBILI DIGITALI'];
export const PROGETTI_DEF = { urbanistica:'Urbanistica', fisioterapia:'Fisioterapia', viola:'Viola' };
export const COLORS = ['#C4965A','#6FA85C','#5C8AB8','#B88C5C','#8A6FA8','#B85C4A','#5CA8A8','#A8A85C'];

export const DEFAULT_FISCO_SETTINGS = {
  irpef: [ {limit:28000, rate:23}, {limit:50000, rate:35}, {limit:100000000, rate:43} ],
  addRegionale: 2.00,
  addComunale: 0.6,
  coeffForfettario: 78,
  aliquotaOrdinaria: 15,
  aliquotaStartup: 5,
  cedolareStd: 21,
  cedolareConcordata: 10,
  deduzioneFondiaria: 5,
  detrPercentuale: 19,
  detrScuolaTetto: 1000,
  detrSportTetto: 210,
  franchigiaMediche: 129.11,
  tettoPremiVita: 530,
  plafondPrevidenza: 5164.57,
  bollo: 2,
  sogliaBollo: 77.47,
  sogliaAcconto: 51.65
};

export const DEFAULT_ILARIA_FISCO = {
  casa: { canoneMensile: 0, mesiAffitto: 12, regime: 'ordinario' },
  speseCasa: { pompaCalore: 200, addolcitore: 100, assCondominio: 75, assCasa: 200, assCasaQuotaCalamita: 0 },
  attivita: { fatturato: 0, coeff: 78, aliquota: 15, contributiVersati: 0, numFattureBollo: 0 },
  previdenza: {
    fondoPensioneInps: { versamento: 0, tipo: 'previdenza', pagatoDa: 'ilaria' },
    polizzaMediolanum: { premio: 0, rischioMorte: false, pagatoDa: 'ilaria' },
    fondoBimbo1: { versamento: 1200, tipo: 'previdenza', pagatoDa: 'ilaria' },
    fondoBimbo2: { versamento: 1200, tipo: 'previdenza', pagatoDa: 'ilaria' }
  },
  figli: [
    { nome:'Figlio/a 1', eta:7, scuola:0, sport:0 },
    { nome:'Figlio/a 2', eta:4, scuola:0, sport:0 }
  ],
  speseMedicheFamiglia: 0,
  acconti: { impostaAnnoPrec: 0, impostaStimataAnno: 0 }
};

export const DEFAULT_DAMIANO_FISCO = {
  attivita: { fatturato: 0, coeff: 78, aliquota: 15, contributiVersati: 0, numFattureBollo: 0 },
  acconti: { impostaAnnoPrec: 0, impostaStimataAnno: 0 }
};

export function makeDefaultState() {
  return {
    cc: [
      { banca:'BCC 2944', tipo:'Normale', intestato:'Damiano', totale:1051.8, ricarica:'Variabile', interessi:0 },
      { banca:'BCC 6116', tipo:'Normale', intestato:'Damiano - Ilaria', totale:0, ricarica:'Variabile', interessi:0 },
      { banca:'BCC PAC', tipo:'50-50', intestato:'Damiano', totale:0, ricarica:100, interessi:0 },
      { banca:'BCC Fondo Pensione', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'BCC Daniele', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'BCC Tommaso', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'Mediolanum', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'Mediolanum Fondo Pensione', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'Mediolanum Ass. Daniele', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'Mediolanum Ass. Tommaso', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'Ass. Sanitaria Censi', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
      { banca:'Ass. Infortuni', tipo:'', intestato:'', totale:0, ricarica:0, interessi:0 },
    ],
    immobiliVendita: [
      { nome:'Coop A03', entrate:0, uscite:0, tasse:0, quota:0 },
      { nome:'VV',       entrate:0, uscite:0, tasse:0, quota:0 },
      { nome:'Pedica',   entrate:0, uscite:0, tasse:0, quota:0 },
    ],
    immobiliNeve: [
      { nome:'Ramoscelli', entrate1:360000, entrate2:410000, uscite1:500000, uscite2:170000 },
    ],
    immobiliIove: [
      { nome:'MSR',   entrate1:360000, entrate2:410000, uscite1:500000, uscite2:170000 },
      { nome:'MSA11', entrate1:220000, uscite1:50000,  entrate2:0, uscite2:0 },
    ],
    auto: [
      { nome:'Freemont', valore:0, speseAnnuali:0 },
      { nome:'Clio',     valore:0, speseAnnuali:0 },
      { nome:'Jeep',     valore:0, speseAnnuali:0 },
      { nome:'Montana',  valore:0, speseAnnuali:0 },
    ],
    collezioni: [],
    revolut: PLATFORM_AREAS.map(a => ([
      { area:a, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
      { area:a, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
      { area:a, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
    ])).flat(),
    etoro: PLATFORM_AREAS.map(a => ([
      { area:a, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
      { area:a, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
      { area:a, asset:'', piattaforma:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
    ])).flat(),
    collecto: [
      { oggetto:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
      { oggetto:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
      { oggetto:'', capitaleVersato:0, valoreAttuale:0, aliquota:26 },
    ],
    amazon: [],
    progetti: {
      urbanistica: ['PRATICHE','APP','SITO','INSTAGRAM','FACEBOOK','YOUTUBE','VIDEOCORSI']
        .map(canale=>({canale, entrate:0, uscite:0, tasse:0, quota:0})),
      fisioterapia: ['APP','SITO','INSTAGRAM','FACEBOOK','YOUTUBE','VIDEOCORSI','AFFITTO GENZANO']
        .map(canale=>({canale, entrate:0, uscite:0, tasse:0, quota:0})),
      viola: ['APP','SITO','INSTAGRAM','FACEBOOK','YOUTUBE','VIDEOCLIP','EVENTI']
        .map(canale=>({canale, entrate:0, uscite:0, tasse:0, quota:0})),
    },
    frazionati: [],

    fiscoSettings: structuredClone(DEFAULT_FISCO_SETTINGS),
    ilaria: structuredClone(DEFAULT_ILARIA_FISCO),
    damiano: structuredClone(DEFAULT_DAMIANO_FISCO),
  };
}
