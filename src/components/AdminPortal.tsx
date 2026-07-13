import { useState, useEffect, FormEvent } from 'react';
import { Gym, Order, EmailLog } from '../types';
import { 
  Users, 
  ShoppingBag, 
  Mail, 
  TrendingUp, 
  Plus, 
  Check, 
  Truck, 
  Clock, 
  DollarSign, 
  ShieldAlert, 
  Loader2, 
  Info,
  ExternalLink,
  ChevronRight,
  UserPlus
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminPortalProps {
  isAdminLoggedIn: boolean;
  onAdminLogin: (password: string) => boolean;
  onAdminLogout: () => void;
}

export default function AdminPortal({ isAdminLoggedIn, onAdminLogin, onAdminLogout }: AdminPortalProps) {
  // Admin Login
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'orders' | 'gyms' | 'emails'>('orders');

  // Form state for creating new Gym
  const [showAddGymModal, setShowAddGymModal] = useState(false);
  const [newGymName, setNewGymName] = useState('');
  const [newGymOwner, setNewGymOwner] = useState('');
  const [newGymEmail, setNewGymEmail] = useState('');
  const [newGymPassword, setNewGymPassword] = useState('welcome123'); // Default password
  const [newGymPhone, setNewGymPhone] = useState('');
  const [newGymAddress, setNewGymAddress] = useState('');
  const [newGymLogoUrl, setNewGymLogoUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [submittingGym, setSubmittingGym] = useState(false);

  // Fetch admin data
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [gymsRes, ordersRes, emailsRes] = await Promise.all([
        fetch('/api/gyms'),
        fetch('/api/orders'),
        fetch('/api/email-logs')
      ]);
      
      const gymsData = await gymsRes.json();
      const ordersData = await ordersRes.json();
      const emailsData = await emailsRes.json();

      setGyms(gymsData);
      setOrders(ordersData);
      setEmails(emailsData);
    } catch (err) {
      console.error("Errore nel caricamento dei dati amministrativi:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchAdminData();
    }
  }, [isAdminLoggedIn]);

  // Handle Admin Login
  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const success = onAdminLogin(adminPassword);
    if (!success) {
      setLoginError("Password amministratore errata. Usa 'admin123'");
    } else {
      setLoginError('');
    }
  };

  // Toggle Gym account status (Attivo/Inattivo)
  const toggleGymStatus = async (gym: Gym) => {
    const nextStatus = gym.statoAccount === 'Attivo' ? 'Inattivo' : 'Attivo';
    try {
      const res = await fetch(`/api/gyms/${gym.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statoAccount: nextStatus })
      });
      if (res.ok) {
        setGyms(prevGyms => 
          prevGyms.map(g => g.id === gym.id ? { ...g, statoAccount: nextStatus } : g)
        );
      }
    } catch (err) {
      console.error("Errore nell'aggiornamento stato palestra:", err);
    }
  };

  // Update order status (In Attesa -> Pagato -> Spedito)
  const updateOrderStatus = async (orderId: string, nextStatus: Order['statoOrdine']) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statoOrdine: nextStatus })
      });
      if (res.ok) {
        // Refresh both orders and email logs
        fetchAdminData();
      }
    } catch (err) {
      console.error("Errore nell'aggiornamento stato ordine:", err);
    }
  };

  // Create a new Gym partner
  const handleCreateGym = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newGymName || !newGymOwner || !newGymEmail || !newGymAddress) {
      setFormError("Nome palestra, titolare, email ed indirizzo sono obbligatori.");
      return;
    }

    setSubmittingGym(true);
    try {
      const response = await fetch('/api/gyms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomePalestra: newGymName,
          nomeTitolare: newGymOwner,
          email: newGymEmail,
          password: newGymPassword,
          telefono: newGymPhone,
          indirizzoSpedizione: newGymAddress,
          logoUrl: newGymLogoUrl || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=80&auto=format&fit=crop",
          statoAccount: "Attivo" // Activate default on admin creation
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || "Errore nella creazione della palestra");
      } else {
        // Refresh gyms and close modal
        setGyms(prev => [...prev, data]);
        setShowAddGymModal(false);
        // Clear fields
        setNewGymName('');
        setNewGymOwner('');
        setNewGymEmail('');
        setNewGymPhone('');
        setNewGymAddress('');
        setNewGymLogoUrl('');
      }
    } catch (err) {
      setFormError("Errore di rete.");
    } finally {
      setSubmittingGym(false);
    }
  };

  const clearEmailLogs = async () => {
    try {
      const res = await fetch('/api/email-logs/clear', { method: 'POST' });
      if (res.ok) {
        setEmails([]);
      }
    } catch (err) {
      console.error("Errore nella pulizia dei logs email:", err);
    }
  };

  // Login view for Admin
  if (!isAdminLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-12" id="admin-login-container">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-3">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-sans font-bold text-slate-800 tracking-tight">Console Amministratore</h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Inserisci la password amministrativa per gestire ordini, sbloccare palestre e monitorare le email inviate.
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-2xl text-xs mb-5 flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">Password Amministratore</label>
              </div>
              <input
                id="admin-password"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Inserisci password..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-slate-50"
              />
            </div>

            <button
              id="admin-login-submit"
              type="submit"
              className="w-full bg-slate-900 text-white font-medium py-3 rounded-xl hover:bg-slate-800 transition shadow-sm text-sm flex items-center justify-center gap-2"
            >
              <span>Accedi alla Console</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Overview Math
  const activeGymsCount = gyms.filter(g => g.statoAccount === 'Attivo').length;
  const pendingOrdersCount = orders.filter(o => o.statoOrdine === 'In Attesa di Bonifico').length;
  const totalSales = orders.filter(o => o.statoOrdine !== 'In Attesa di Bonifico').reduce((sum, o) => sum + o.totale, 0);

  return (
    <div className="space-y-8" id="admin-dashboard-active">
      {/* Top statistics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Palestre Attive</span>
            <span className="text-xl font-bold text-slate-800">{activeGymsCount} su {gyms.length}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-pink-50 text-pink-600 rounded-2xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">In Attesa Bonifico</span>
            <span className="text-xl font-bold text-slate-800">{pendingOrdersCount} ordini</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Incasso Ricevuto</span>
            <span className="text-xl font-bold text-slate-800">{totalSales.toFixed(2)} €</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Canone d'ingresso</span>
            <span className="text-xl font-bold text-slate-800">249 € una tantum</span>
          </div>
        </div>

      </div>

      {/* Admin Action Menu Tabs */}
      <div className="border-b border-slate-200 flex flex-wrap justify-between items-center gap-4 pb-0.5">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm font-semibold transition px-2 border-b-2 ${
              activeTab === 'orders' 
                ? 'border-slate-800 text-slate-850' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Gestione Ordini ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('gyms')}
            className={`pb-3 text-sm font-semibold transition px-2 border-b-2 ${
              activeTab === 'gyms' 
                ? 'border-slate-800 text-slate-850' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Gestione Palestre ({gyms.length})
          </button>
          <button
            onClick={() => setActiveTab('emails')}
            className={`pb-3 text-sm font-semibold transition px-2 border-b-2 ${
              activeTab === 'emails' 
                ? 'border-slate-800 text-slate-850' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Email Automatiche Inviate ({emails.length})
          </button>
        </div>

        {activeTab === 'gyms' && (
          <button
            onClick={() => setShowAddGymModal(true)}
            className="bg-slate-900 text-white hover:bg-slate-800 font-semibold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm mb-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nuova Palestra Partner</span>
          </button>
        )}

        {activeTab === 'emails' && emails.length > 0 && (
          <button
            onClick={clearEmailLogs}
            className="text-slate-500 hover:text-rose-600 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition mb-2 border border-slate-200"
          >
            Svuota Log Email
          </button>
        )}
      </div>

      {/* Tab Contents */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <span className="text-xs">Caricamento in corso...</span>
          </div>
        ) : (
          <>
            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                {orders.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-2">
                    <p className="text-sm font-semibold text-slate-600">Nessun ordine nel database</p>
                    <p className="text-xs text-slate-400">Le palestre partner non hanno ancora inviato ordini B2B.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {orders.map((order) => (
                      <div key={order.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 hover:border-slate-300 transition">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
                          
                          {/* Gym logo and details in order */}
                          <div className="flex items-center gap-3">
                            <img 
                              src={order.gymLogoUrl} 
                              alt={order.gymNome} 
                              className="w-12 h-12 rounded-xl object-cover border border-slate-100 bg-slate-50 shadow-inner shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=80&auto=format&fit=crop";
                              }}
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-800 text-sm leading-none">{order.gymNome}</span>
                                <span className="text-[10px] text-slate-400 font-mono">ID: {order.gymId}</span>
                              </div>
                              <span className="text-[11px] text-slate-400 block mt-1">
                                Data Ordine: {new Date(order.data).toLocaleString('it-IT')}
                              </span>
                            </div>
                          </div>

                          {/* Order State badge & controls */}
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Stato:</span>
                            
                            {order.statoOrdine === 'In Attesa di Bonifico' && (
                              <span className="bg-pink-50 text-pink-700 border border-pink-100 px-3 py-1 rounded-full text-xs font-semibold">
                                In Attesa Bonifico
                              </span>
                            )}
                            {order.statoOrdine === 'Pagato' && (
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full text-xs font-semibold">
                                Pagato
                              </span>
                            )}
                            {order.statoOrdine === 'Spedito' && (
                              <span className="bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">
                                Spedito
                              </span>
                            )}

                            {/* Transition Controls */}
                            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-xl p-1 shrink-0">
                              {order.statoOrdine === 'In Attesa di Bonifico' && (
                                <button
                                  onClick={() => updateOrderStatus(order.id, 'Pagato')}
                                  className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg shadow-sm transition"
                                >
                                  Registra Bonifico Ricevuto
                                </button>
                              )}
                              {order.statoOrdine === 'Pagato' && (
                                <button
                                  onClick={() => updateOrderStatus(order.id, 'Spedito')}
                                  className="text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1 rounded-lg shadow-sm transition flex items-center gap-1"
                                >
                                  <Truck className="w-3.5 h-3.5" />
                                  <span>Affida a Fornitore Tedesco (No MOQ)</span>
                                </button>
                              )}
                              {order.statoOrdine === 'Spedito' && (
                                <span className="text-[11px] text-slate-400 font-medium px-2 py-0.5 block">Nessuna azione - Completato</span>
                              )}
                            </div>

                          </div>
                        </div>

                        {/* Order items list detail */}
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-2">Articoli Ordinati:</span>
                          <div className="space-y-2">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex justify-between items-center text-xs text-slate-700">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-slate-800">{item.quantita}x</span>
                                  <span>{item.nomeProdotto}</span>
                                </div>
                                <span className="font-mono text-slate-500">{(item.prezzoUnitario * item.quantita).toFixed(2)} €</span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-200/80 flex justify-between items-baseline">
                            <span className="text-xs text-slate-500">Totale della transazione:</span>
                            <span className="font-bold text-slate-800 text-base">{order.totale.toFixed(2)} €</span>
                          </div>
                        </div>

                        {/* Integration manual workflow assistant */}
                        <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-950 flex items-start gap-3">
                          <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <span className="font-bold text-indigo-900">Istruzioni Gestionali per Giuseppe (No MOQ):</span>
                            {order.statoOrdine === 'In Attesa di Bonifico' && (
                              <p className="text-indigo-900/80 leading-normal">
                                Attendi l'accredito di <strong className="text-indigo-950">{order.totale.toFixed(2)}€</strong> con causale <strong className="font-mono text-[11px] bg-white/60 px-1 border border-indigo-200 rounded">Ordine #{order.id} - ...</strong>. Una volta verificato il bonifico, clicca su "Registra Bonifico Ricevuto".
                              </p>
                            )}
                            {order.statoOrdine === 'Pagato' && (
                              <p className="text-indigo-900/80 leading-normal">
                                Il pagamento è stato verificato! Adesso devi ordinare questi esatti integratori alimentari di qualità tedesca ed inviare il logo di <strong className="text-indigo-950">{order.gymNome}</strong> (<a href={order.gymLogoUrl} target="_blank" className="font-bold underline flex inline-flex items-center gap-0.5">Logo Link <ExternalLink className="w-3 h-3" /></a>) affinché stampino l'etichetta personalizzata della palestra direttamente sulla confezione.
                              </p>
                            )}
                            {order.statoOrdine === 'Spedito' && (
                              <p className="text-indigo-900/80 leading-normal">
                                L'ordine è stato inoltrato ed è in viaggio con tracking tedesco direttamente verso la palestra partner.
                              </p>
                            )}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* GYMS MANAGEMENT TAB */}
            {activeTab === 'gyms' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-4">Palestra / Logo</th>
                        <th className="py-3 px-4">Titolare</th>
                        <th className="py-3 px-4">Credenziali / Contatti</th>
                        <th className="py-3 px-4">Indirizzo di Spedizione</th>
                        <th className="py-3 px-4 text-center">Stato Account</th>
                        <th className="py-3 px-4 text-right">Azioni</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                      {gyms.map((gym) => (
                        <tr key={gym.id} className="hover:bg-slate-50/50 transition">
                          <td className="py-4 px-4 flex items-center gap-3">
                            <img 
                              src={gym.logoUrl} 
                              alt={gym.nomePalestra} 
                              className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-slate-200"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=80&auto=format&fit=crop";
                              }}
                            />
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-800 text-sm block">{gym.nomePalestra}</span>
                              <span className="text-[10px] font-mono text-slate-400">ID: {gym.id}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-800">{gym.nomeTitolare}</td>
                          <td className="py-4 px-4 space-y-1">
                            <span className="block font-medium">{gym.email}</span>
                            <span className="text-[10px] text-slate-400 block">Pass: <code className="font-mono bg-slate-100 px-1 border border-slate-200 rounded">{gym.password || 'welcome123'}</code></span>
                            <span className="text-[10px] text-slate-400 block">Tel: {gym.telefono}</span>
                          </td>
                          <td className="py-4 px-4 max-w-[200px] truncate" title={gym.indirizzoSpedizione}>
                            {gym.indirizzoSpedizione}
                          </td>
                          <td className="py-4 px-4 text-center">
                            {gym.statoAccount === 'Attivo' ? (
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                                Attivo
                              </span>
                            ) : (
                              <span className="bg-slate-100 text-slate-400 border border-slate-200 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                                Inattivo (Bloccato)
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              id={`toggle-status-${gym.id}`}
                              onClick={() => toggleGymStatus(gym)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                                gym.statoAccount === 'Attivo' 
                                  ? 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100' 
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                              }`}
                            >
                              {gym.statoAccount === 'Attivo' ? 'Disattiva' : 'Attiva'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* EMAIL LOGS TAB */}
            {activeTab === 'emails' && (
              <div className="space-y-6">
                <div className="bg-amber-50 border border-amber-100 text-amber-850 p-4 rounded-3xl text-xs flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-amber-900 text-sm mb-1">Simulatore di Notifiche Email automatiche</span>
                    Essendo questa una web app in sandbox, non è associato un server SMTP reale (es. SendGrid/Resend) per l'invio fisico. Tuttavia, qui sotto vedi in <strong>tempo reale</strong> le esatte email generate e pronte per la spedizione quando viene inoltrato un ordine o modificato uno stato!
                  </div>
                </div>

                {emails.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-2">
                    <p className="text-sm font-semibold text-slate-600">Nessuna email generata nei logs</p>
                    <p className="text-xs text-slate-400">Invia un ordine dal portale palestra per vedere le email generate in tempo reale.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {emails.map((email) => (
                      <div key={email.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                        <div className="bg-slate-950 px-4 py-3 flex flex-wrap justify-between items-center border-b border-slate-800 text-[11px] font-mono gap-2 text-slate-400">
                          <div className="flex items-center gap-2">
                            <span className="bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/30 font-semibold uppercase text-[9px] tracking-wider">
                              {email.tipo}
                            </span>
                            <span>A: <strong>{email.destinatario}</strong></span>
                          </div>
                          <span>Generata: {new Date(email.timestamp).toLocaleTimeString('it-IT')}</span>
                        </div>
                        <div className="p-4 border-b border-slate-800 bg-slate-900/60 font-sans text-xs">
                          <span className="text-slate-400 block mb-1">Oggetto dell'email:</span>
                          <span className="font-bold text-slate-100 text-sm">{email.oggetto}</span>
                        </div>
                        <div className="p-5 font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-60 overflow-y-auto">
                          {email.corpo}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* MODAL: ADD NEW GYM */}
      {showAddGymModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-150 pb-3 mb-4">
              <h3 className="font-sans font-bold text-slate-800 text-base flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                <span>Onboarding Nuova Palestra</span>
              </h3>
              <button 
                onClick={() => setShowAddGymModal(false)}
                className="text-slate-400 hover:text-slate-600 font-semibold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl text-xs mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateGym} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nome Palestra B2B</label>
                  <input
                    id="new-gym-name"
                    type="text"
                    value={newGymName}
                    onChange={(e) => setNewGymName(e.target.value)}
                    placeholder="es. Iron Temple S.S.D."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nome Titolare (Referente)</label>
                  <input
                    id="new-gym-owner"
                    type="text"
                    value={newGymOwner}
                    onChange={(e) => setNewGymOwner(e.target.value)}
                    placeholder="es. Marco Rossi"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Email di Accesso (Unica)</label>
                  <input
                    id="new-gym-email"
                    type="email"
                    value={newGymEmail}
                    onChange={(e) => setNewGymEmail(e.target.value)}
                    placeholder="es. titolare@irontemple.it"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Password Iniziale</label>
                  <input
                    id="new-gym-password"
                    type="text"
                    value={newGymPassword}
                    onChange={(e) => setNewGymPassword(e.target.value)}
                    placeholder="welcome123"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Telefono</label>
                  <input
                    id="new-gym-phone"
                    type="text"
                    value={newGymPhone}
                    onChange={(e) => setNewGymPhone(e.target.value)}
                    placeholder="+39 345..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">URL Immagine Logo Palestra</label>
                  <input
                    id="new-gym-logo"
                    type="text"
                    value={newGymLogoUrl}
                    onChange={(e) => setNewGymLogoUrl(e.target.value)}
                    placeholder="https://... o lascia vuoto"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Indirizzo di Spedizione Completo (Consegna Diretta)</label>
                <textarea
                  id="new-gym-address"
                  rows={2}
                  value={newGymAddress}
                  onChange={(e) => setNewGymAddress(e.target.value)}
                  placeholder="es. Via Roma 42, Milano (MI) 20121"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-[11px] text-slate-500 leading-relaxed">
                <strong>Onboarding B2B</strong>: Questa operazione sblocca istantaneamente l'accesso al portale B2B per la palestra con prezzi di fabbrica scontati del 5%. Assicurati di aver ricevuto il canone di attivazione di <strong>249€</strong> prima dell'abilitazione.
              </div>

              <button
                id="submit-new-gym-btn"
                type="submit"
                disabled={submittingGym}
                className="w-full bg-slate-900 text-white font-semibold py-2.5 rounded-xl text-xs hover:bg-slate-800 transition flex justify-center items-center gap-2"
              >
                {submittingGym ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Salvataggio...</span>
                  </>
                ) : (
                  <span>Registra e Abilita B2B</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
