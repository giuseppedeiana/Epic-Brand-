import { useState, useEffect, FormEvent } from 'react';
import { Gym, Product, Order } from '../types';
import { 
  ShoppingBag, 
  Download, 
  Trash2, 
  CheckCircle, 
  Lock, 
  User, 
  FileText, 
  ArrowRight, 
  Loader2, 
  Check, 
  CreditCard,
  Plus,
  Minus,
  AlertCircle,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GymPortalProps {
  currentUser: Gym | null;
  onLoginSuccess: (gym: Gym) => void;
  onLogout: () => void;
}

interface CartItem {
  product: Product;
  quantita: number;
}

export default function GymPortal({ currentUser, onLoginSuccess, onLogout }: GymPortalProps) {
  // Login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loadingLogin, setLoadingLogin] = useState(false);

  // App states
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [showCertModal, setShowCertModal] = useState<Product | null>(null);
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch products
  useEffect(() => {
    if (currentUser) {
      fetch('/api/products')
        .then((res) => res.json())
        .then((data) => setProducts(data))
        .catch((err) => console.error("Errore nel caricamento dei prodotti:", err));
    }
  }, [currentUser]);

  // Handle Login
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLoginError("Inserisci email e password");
      return;
    }
    setLoadingLogin(true);
    setLoginError('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (!response.ok) {
        setLoginError(data.error || "Errore sconosciuto di autenticazione");
      } else {
        if (data.userType === 'gym') {
          onLoginSuccess(data.user);
        } else {
          setLoginError("Queste credenziali sono per l'Amministratore. Accedi tramite il pannello Admin.");
        }
      }
    } catch (err) {
      setLoginError("Impossibile connettersi al server.");
    } finally {
      setLoadingLogin(false);
    }
  };

  // Cart operations
  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) => 
          item.product.id === product.id 
            ? { ...item, quantita: item.quantita + 1 } 
            : item
        );
      }
      return [...prevCart, { product, quantita: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prevCart) => 
      prevCart.map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantita + delta;
          return newQty > 0 ? { ...item, quantita: newQty } : item;
        }
        return item;
      }).filter((item) => item.quantita > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.prezzoFabbricaScontato * item.quantita), 0);

  // Submit Order
  const handlePlaceOrder = async () => {
    if (!currentUser || cart.length === 0) return;
    setIsSubmittingOrder(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gymId: currentUser.id,
          items: cart.map(item => ({
            productId: item.product.id,
            quantita: item.quantita
          }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Errore nell'invio dell'ordine");
      } else {
        setPlacedOrder(data.order);
        setShowOrderSuccess(true);
        setCart([]); // Reset cart
      }
    } catch (err) {
      setErrorMessage("Errore di connessione durante l'invio.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Login view
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12" id="gym-login-container">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-sans font-bold text-slate-800 tracking-tight">Portale Palestre Partner</h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Accesso riservato ed esclusivo per l'ordine di integratori alimentari in white-label.
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-2xl text-xs mb-5 flex items-start gap-2.5 leading-normal">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Registrata</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="es. titolare@nomepalestra.it"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password di Accesso</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50"
              />
            </div>

            <button
              id="login-submit-button"
              type="submit"
              disabled={loadingLogin}
              className="w-full bg-slate-900 text-white font-medium py-3 rounded-xl hover:bg-slate-800 transition shadow-sm active:scale-[0.98] text-sm flex items-center justify-center gap-2"
            >
              {loadingLogin ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifica credenziali...</span>
                </>
              ) : (
                <>
                  <span>Accedi al Portale</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <span className="text-[11px] text-slate-400 block leading-normal">
              L'account della tua palestra viene creato da Giuseppe dopo il saldo della quota di attivazione una tantum di 249€. Per richiedere l'accesso contatta giuseppedeiana.info@gmail.com
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Active view for logged in Gyms
  return (
    <div className="space-y-8" id="gym-dashboard-active">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-800 rounded-3xl p-8 text-white relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-300 font-mono text-xs tracking-wider uppercase font-semibold">
              <User className="w-3.5 h-3.5" />
              <span>Portale Partner Abilitato</span>
            </div>
            <h1 className="text-3xl font-sans font-bold tracking-tight text-slate-100">
              Benvenuto, {currentUser.nomeTitolare}!
            </h1>
            <p className="text-indigo-200/80 text-sm max-w-xl">
              Partner: <strong className="text-white">{currentUser.nomePalestra}</strong> | Spedizione: <strong>{currentUser.indirizzoSpedizione}</strong>
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-3 rounded-2xl shrink-0 backdrop-blur-sm">
            <img 
              src={currentUser.logoUrl} 
              alt={currentUser.nomePalestra} 
              className="w-12 h-12 rounded-xl object-cover bg-slate-850 border border-white/20 shadow-sm"
              onError={(e) => {
                // Fallback if image fails
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=80&auto=format&fit=crop";
              }}
            />
            <div>
              <span className="text-[10px] text-slate-400 block">Sconto B2B Attivo</span>
              <span className="text-sm font-semibold text-emerald-400">-5% di Fabbrica</span>
              <span className="text-[10px] text-indigo-300 block">Spedizione No MOQ (Qualità Tedesca)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Catalog, Cart & Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Center: Catalog and Certifications */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Certificate Download Section */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-slate-800 text-base leading-none">I tuoi Certificati Chimici & HACCP</h3>
                <p className="text-xs text-slate-500 mt-1">Scarica le analisi ufficiali di laboratorio dei prodotti base per la tua palestra.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition p-4 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-800 block">Certificato Creatina Pura WADA</span>
                  <span className="text-[10px] text-slate-400 block">Analisi Purezza, Glutine & Lattosio</span>
                </div>
                <button 
                  onClick={() => setShowCertModal(products[0] || null)}
                  className="p-2 bg-white text-slate-700 hover:text-indigo-600 border border-slate-100 hover:border-slate-200 shadow-sm rounded-xl transition"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition p-4 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-800 block">Scheda HACCP Proteine Whey</span>
                  <span className="text-[10px] text-slate-400 block">Idoneità alimentare ed ingredientistica</span>
                </div>
                <button 
                  onClick={() => setShowCertModal(products[1] || null)}
                  className="p-2 bg-white text-slate-700 hover:text-indigo-600 border border-slate-100 hover:border-slate-200 shadow-sm rounded-xl transition"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Catalog Cards */}
          <div>
            <h3 className="text-lg font-sans font-bold text-slate-800 tracking-tight mb-4 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-indigo-600" />
              <span>Catalogo Integratori White-Label</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {products.map((product) => (
                <div 
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col hover:border-indigo-200 transition duration-300"
                >
                  <div className="h-44 overflow-hidden relative bg-slate-100">
                    <img 
                      src={product.immagineUrl} 
                      alt={product.nomeProdotto} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 text-slate-900 border border-slate-100 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                      Confezione Neutra
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h4 className="font-sans font-bold text-slate-800 text-sm leading-tight">{product.nomeProdotto}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{product.descrizione}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 line-through block">Listino: {product.prezzoFabbricaListino.toFixed(2)}€</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-base font-bold text-slate-900">{product.prezzoFabbricaScontato.toFixed(2)}€</span>
                          <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1 rounded">-5% B2B</span>
                        </div>
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition shadow-sm active:scale-[0.98] flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Aggiungi</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Cart & Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm sticky top-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-slate-800" />
                <h3 className="font-sans font-bold text-slate-800 text-sm">Carrello Ordine</h3>
              </div>
              <span className="bg-slate-100 text-slate-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                {cart.reduce((sum, item) => sum + item.quantita, 0)} prodotti
              </span>
            </div>

            {errorMessage && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl text-xs flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <div className="w-12 h-12 bg-slate-50 border border-dashed border-slate-200 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-500">Il carrello è vuoto</p>
                <p className="text-[10px] text-slate-400 px-6 leading-relaxed">Seleziona i prodotti dal catalogo per configurare l'ordine white-label.</p>
              </div>
            ) : (
              <>
                {/* Cart items list */}
                <div className="max-h-[300px] overflow-y-auto space-y-3 pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex gap-3 bg-slate-50/65 border border-slate-100 p-3 rounded-2xl">
                      <img 
                        src={item.product.immagineUrl} 
                        alt={item.product.nomeProdotto} 
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <h5 className="font-semibold text-slate-800 text-xs truncate leading-tight">{item.product.nomeProdotto}</h5>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">{(item.product.prezzoFabbricaScontato * item.quantita).toFixed(2)}€</span>
                          <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-lg px-1.5 py-0.5 shadow-sm">
                            <button 
                              onClick={() => updateQuantity(item.product.id, -1)}
                              className="text-slate-400 hover:text-slate-800 transition"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-semibold text-slate-800 w-4 text-center">{item.quantita}</span>
                            <button 
                              onClick={() => updateQuantity(item.product.id, 1)}
                              className="text-slate-400 hover:text-slate-800 transition"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-400 hover:text-rose-600 transition p-1 align-top h-fit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Pricing summary */}
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Imponibile prodotti</span>
                    <span>{cartTotal.toFixed(2)}€</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Spedizione (Formula No MOQ)</span>
                    <span className="text-emerald-600 font-medium">OMAGGIO</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200/80 flex justify-between font-bold text-slate-800 text-sm">
                    <span>Totale da Pagare</span>
                    <span>{cartTotal.toFixed(2)}€</span>
                  </div>
                </div>

                <button
                  id="checkout-order-button"
                  onClick={handlePlaceOrder}
                  disabled={isSubmittingOrder}
                  className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-2xl hover:bg-slate-800 transition shadow-md active:scale-[0.98] text-xs flex items-center justify-center gap-2"
                >
                  {isSubmittingOrder ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Elaborazione ordine...</span>
                    </>
                  ) : (
                    <>
                      <span>Invia Ordine (Paga con Bonifico)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* MODAL: MOCK DOWNLOAD CERTIFICATES */}
      {showCertModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <div className="text-center">
                <h3 className="font-sans font-bold text-slate-800 text-lg">Certificato Scaricato!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Hai scaricato correttamente la scheda tecnica e l'analisi di laboratorio per: <br />
                  <strong className="text-slate-800 font-bold">{showCertModal.nomeProdotto}</strong>
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs space-y-2 font-mono text-slate-600">
                <div className="flex justify-between">
                  <span>File:</span>
                  <span className="text-indigo-600 font-semibold">{showCertModal.id}_haccp_analysis.pdf</span>
                </div>
                <div className="flex justify-between">
                  <span>Analisi Chimica:</span>
                  <span className="text-emerald-600 font-semibold">99.8% Purezza Conforme</span>
                </div>
                <div className="flex justify-between">
                  <span>Certificato WADA:</span>
                  <span className="text-emerald-600 font-semibold">Doping-Free Approved</span>
                </div>
                <div className="flex justify-between">
                  <span>Audit HACCP:</span>
                  <span className="text-emerald-600 font-semibold">Superato (Grade A)</span>
                </div>
              </div>

              <button
                onClick={() => setShowCertModal(null)}
                className="w-full bg-slate-900 text-white font-medium py-2.5 rounded-xl text-xs hover:bg-slate-800 transition"
              >
                Chiudi Scheda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL SCREEN MODAL: ORDER SUCCESS & IBAN INSTRUCTIONS */}
      {showOrderSuccess && placedOrder && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-8 shadow-2xl relative overflow-y-auto max-h-[90vh]">
            <div className="text-center space-y-3">
              <div className="mx-auto w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shadow-inner">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-sans font-bold text-slate-800 tracking-tight">Ordine Ricevuto con Successo!</h2>
              <p className="text-xs text-slate-500">
                L'ordine <strong className="text-slate-800">#{placedOrder.id}</strong> è stato registrato ed è <strong className="text-pink-600 font-semibold">In Attesa di Bonifico Bancario</strong>.
              </p>
            </div>

            {/* Email send banner simulation */}
            <div className="my-5 bg-sky-50 border border-sky-100 rounded-2xl p-3 text-xs text-sky-700 flex items-start gap-2.5 leading-normal">
              <Mail className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block text-sky-800">Notifiche automatiche inviate:</span>
                1. Email a Giuseppe Deiana per controllo IBAN & packaging.<br />
                2. Email di riepilogo inviata alla tua casella: <strong className="text-slate-800">{currentUser.email}</strong>
              </div>
            </div>

            {/* Bank Transfer Box */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">Coordinate per il Bonifico Bancario</h4>
              </div>

              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">Importo da Bonificare:</span>
                  <span className="font-bold text-emerald-400 text-sm">{placedOrder.totale.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">Beneficiario:</span>
                  <span className="font-medium text-slate-200">Giuseppe Deiana</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">Banca d'Appoggio:</span>
                  <span className="font-medium text-slate-200">UniCredit Banca S.p.A.</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">IBAN del Conto:</span>
                  <div className="bg-white/5 border border-white/10 p-2.5 rounded-xl font-mono text-xs flex justify-between items-center text-slate-200">
                    <span>IT89 A 12345 67890 123456789012</span>
                    <button 
                      onClick={() => navigator.clipboard.writeText("IT89 A 12345 67890 123456789012")}
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 transition"
                    >
                      Copia
                    </button>
                  </div>
                </div>
                <div className="pt-2 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
                  <span className="text-amber-300 block font-semibold text-[11px] mb-1">Causale Obbligatoria del Bonifico:</span>
                  <span className="font-mono text-xs font-bold text-amber-200">
                    Ordine #{placedOrder.id} - {currentUser.nomePalestra}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center text-[11px] text-slate-500 leading-normal">
              Spediremo la merce con corriere espresso direttamente dalla Germania non appena il bonifico sarà accreditato (1-2 giorni lavorativi).
            </div>

            <div className="mt-6">
              <button
                id="close-success-order-button"
                onClick={() => {
                  setShowOrderSuccess(false);
                  setPlacedOrder(null);
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl text-xs transition"
              >
                Ho preso nota, torna alla Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
