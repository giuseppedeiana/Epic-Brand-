import { FormEvent, useState } from 'react';
import { 
  Dumbbell, 
  ShieldCheck, 
  CheckCircle, 
  Zap, 
  Coins, 
  ChevronRight, 
  Sparkles, 
  ShoppingBag, 
  FileText, 
  ArrowRight,
  Truck,
  Layers,
  Award,
  Users
} from 'lucide-react';

interface LandingPageProps {
  onNavigateToGym: () => void;
  onNavigateToAdmin: () => void;
}

export default function LandingPage({ onNavigateToGym, onNavigateToAdmin }: LandingPageProps) {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestName, setRequestName] = useState('');
  const [requestGym, setRequestGym] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!requestName || !requestGym || !requestEmail) return;
    setRequestSent(true);
    setTimeout(() => {
      setRequestSent(false);
      setShowRequestModal(false);
      setRequestName('');
      setRequestGym('');
      setRequestEmail('');
    }, 3000);
  };

  return (
    <div className="space-y-20 py-4" id="landing-page-root">
      
      {/* 1. HERO SECTION */}
      <section className="relative bg-slate-900 rounded-3xl overflow-hidden px-6 py-16 md:py-24 text-white border border-slate-800 shadow-xl">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 font-mono text-xs px-3.5 py-1.5 rounded-full uppercase tracking-wider border border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Formula No MOQ - Qualità Tedesca Garantita</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-sans font-extrabold tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-white to-slate-300">
            Crea la Linea di Integratori <br className="hidden md:inline" />
            <span className="text-emerald-400">con il Brand della tua Palestra</span>
          </h1>

          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Accedi al nostro portale B2B privato riservato alle migliori palestre italiane. Ottieni integratori ad altissimo valore biologico, personalizzati con il tuo logo a prezzi di fabbrica scontati del 5%, con spedizione diretta tedesca senza ordine minimo.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <button
              id="cta-enter-portal"
              onClick={onNavigateToGym}
              className="w-full sm:w-auto bg-emerald-500 text-slate-950 font-bold px-8 py-4 rounded-2xl hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20 active:scale-[0.98] text-sm flex items-center justify-center gap-2"
            >
              <span>Accedi all'Area Riservata</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              id="cta-request-access"
              onClick={() => setShowRequestModal(true)}
              className="w-full sm:w-auto bg-slate-800 text-slate-200 hover:bg-slate-750 font-semibold px-8 py-4 rounded-2xl border border-slate-700 transition text-sm flex items-center justify-center gap-2"
            >
              <span>Diventa Partner (Entry Fee 249€)</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 border-t border-slate-800/80 max-w-3xl mx-auto text-left">
            <div className="space-y-1">
              <span className="text-xs text-slate-500 block">Sconto di Fabbrica</span>
              <span className="text-xl font-bold text-white block">-5% di Listino</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-500 block">Nessun Minimo d'Ordine</span>
              <span className="text-xl font-bold text-emerald-400 block">Formula No MOQ</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-500 block">Quota di Attivazione</span>
              <span className="text-xl font-bold text-white block">249€ Una Tantum</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-500 block">Fornitura Premium</span>
              <span className="text-xl font-bold text-indigo-400 block">Qualità Tedesca</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE BUSINESS MODEL & HOW IT WORKS */}
      <section className="space-y-12 max-w-5xl mx-auto">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest font-mono">Come Funziona</span>
          <h2 className="text-3xl font-sans font-bold text-slate-900 tracking-tight">Il Modello di Business Semplice & Scalabile</h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Abbiamo digitalizzato l'intera filiera produttiva per consentirti di lanciare il tuo brand senza investimenti milionari o magazzini ingombranti.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-bold font-mono">
              1
            </div>
            <h3 className="font-sans font-bold text-slate-800 text-base">Paghi l'Attivazione B2B</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Paghi una quota di abilitazione di <strong>249€ una tantum</strong>. Epic Brand  configurerà personalmente le credenziali private della tua palestra e collegherà il tuo account al flusso di fornitura tedesco.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-bold font-mono">
              2
            </div>
            <h3 className="font-sans font-bold text-slate-800 text-base">Carichi il tuo Logo</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Nell'area privata vedi i prodotti neutri. Carichi semplicemente il logo della tua palestra e noi lo elaboriamo gratuitamente per essere perfettamente adattato ai prodotti fisici e ai mockup digitali.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center font-bold font-mono">
              3
            </div>
            <h3 className="font-sans font-bold text-slate-800 text-base">Ordini senza Limiti (No MOQ)</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ordini anche 1 singolo pezzo. Invii l'ordine sul portale B2B ed esegui il pagamento sicuro tramite bonifico bancario (IBAN). Il fornitore tedesco spedisce direttamente alla tua palestra con etichette personalizzate.
            </p>
          </div>

        </div>
      </section>

      {/* 3. CORE BENEFITS */}
      <section className="bg-slate-50 border border-slate-200/80 rounded-3xl p-8 md:p-12">
        <div className="max-w-3xl mx-auto space-y-6">
          
          <div className="space-y-4 text-center md:text-left">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest font-mono">Vantaggi Competitivi</span>
            <h2 className="text-3xl font-sans font-bold text-slate-900 tracking-tight leading-tight">
              Perché scegliere il nostro Portale White-Label
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Collaboriamo esclusivamente con produttori selezionati di qualità tedesca, leader europei nella produzione di integratori sportivi ad alta solubilità e formulazione pura. Questo ti permette di servire i tuoi iscritti in totale sicurezza.
            </p>

            <div className="space-y-6 pt-4 text-left">
              <div className="flex gap-4 items-start">
                <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">Analisi di Laboratorio (Purezza e Sicurezza) Incluse</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">Forniamo analisi di laboratorio dettagliate per certificare la massima purezza e sicurezza di ogni lotto. Ogni prodotto di qualità tedesca (creatina, proteine, aminoacidi) ha certificazioni HACCP scaricabili direttamente dall'area riservata della tua palestra.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">Margini di Profitto Elevati</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">Avendo prezzi di fabbrica scontati del 5%, puoi raddoppiare il tuo investimento rivendendo l'integratore al pubblico con il brand esclusivo della tua palestra.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">Zero Costi Fissi di Magazzino</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">Grazie alla formula senza ordine minimo (No MOQ), acquisti solo ciò che i tuoi clienti hanno già ordinato o pre-pagato in palestra.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 4. CALL TO ACTION / REGISTRATION INFO BANNER */}
      <section className="bg-indigo-950 border border-slate-800 rounded-3xl p-8 md:p-12 text-white text-center space-y-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl -mt-40"></div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl font-sans font-bold tracking-tight text-slate-100">
            Pronto a Scalare i Margini della tua Palestra?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left pt-2">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">
                <CheckCircle className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-white">Margini Elevati</h4>
              <p className="text-[11px] text-indigo-200/80 leading-relaxed">Rivendi gli integratori col tuo brand esclusivo raddoppiando l'investimento.</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">
                <CheckCircle className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-white">Zero MOQ e Rischio</h4>
              <p className="text-[11px] text-indigo-200/80 leading-relaxed">Acquisti solo il venduto senza obbligo di magazzino né minimi d'ordine.</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">
                <CheckCircle className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-sm text-white">Grafica Inclusa</h4>
              <p className="text-[11px] text-indigo-200/80 leading-relaxed">Elaboriamo gratuitamente il tuo logo per adattarlo a prodotti e mockup.</p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
            <button
              id="cta-footer-enter"
              onClick={onNavigateToGym}
              className="bg-white text-slate-950 font-bold px-6 py-3 rounded-xl hover:bg-slate-100 transition shadow-md active:scale-[0.98] text-xs flex items-center justify-center gap-1.5"
            >
              <span>Accedi all'Area Privata</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              id="cta-footer-request"
              onClick={() => setShowRequestModal(true)}
              className="bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-xl hover:bg-emerald-400 transition shadow-md active:scale-[0.98] text-xs flex items-center justify-center gap-1.5"
            >
              <span>Richiedi Attivazione (249€)</span>
            </button>
          </div>
        </div>
      </section>

      {/* REQUEST PARTNERSHIP MODAL */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-150 pb-3 mb-4">
              <h3 className="font-sans font-bold text-slate-800 text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" />
                <span>Richiesta Onboarding B2B</span>
              </h3>
              <button 
                onClick={() => setShowRequestModal(false)}
                className="text-slate-400 hover:text-slate-600 font-semibold"
              >
                ✕
              </button>
            </div>

            {requestSent ? (
              <div className="py-8 text-center space-y-3">
                <div className="mx-auto w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 text-sm">Richiesta Ricevuta!</h4>
                <p className="text-xs text-slate-500 leading-relaxed px-4">
                  Abbiamo inviato un'email di follow-up a Giuseppe Deiana. Ti contatteremo entro 24 ore lavorative per inoltrarti le coordinate di pagamento per l'attivazione (249€) e ricevere il tuo logo in alta risoluzione.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nome Completo Titolare</label>
                  <input
                    id="req-name"
                    type="text"
                    required
                    value={requestName}
                    onChange={(e) => setRequestName(e.target.value)}
                    placeholder="es. Mario Rossi"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nome della tua Palestra</label>
                  <input
                    id="req-gym"
                    type="text"
                    required
                    value={requestGym}
                    onChange={(e) => setRequestGym(e.target.value)}
                    placeholder="es. Power Gym S.S.D."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email di Contatto</label>
                  <input
                    id="req-email"
                    type="email"
                    required
                    value={requestEmail}
                    onChange={(e) => setRequestEmail(e.target.value)}
                    placeholder="es. info@powergym.it"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-[11px] text-slate-500 leading-relaxed">
                  <strong>Nota amministrativa</strong>: Dopo l'invio, riceverai le istruzioni IBAN per il pagamento dei 249€. Una volta confermato l'accredito, Giuseppe attiverà le tue credenziali e potrai inserire gli ordini.
                </div>

                <button
                  id="submit-req-btn"
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-xs transition"
                >
                  Invia Richiesta di Attivazione
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
