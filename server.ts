import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Gym, Product, Order, OrderItem, EmailLog } from "./src/types";
import {
  seedDatabaseIfEmpty,
  getProducts,
  getGyms,
  addGym,
  updateGym,
  getOrders,
  addOrder,
  updateOrder,
  getEmailLogs,
  addEmailLog,
  clearEmailLogs
} from "./src/firebase";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize and seed Firebase Firestore database on startup
  try {
    console.log("Inizializzazione connessione Firebase Firestore...");
    await seedDatabaseIfEmpty();
    console.log("Inizializzazione completata con successo.");
  } catch (err) {
    console.error("Errore critico durante l'inizializzazione di Firebase:", err);
  }

  // Middleware to parse body
  app.use(express.json());

  // API endpoints

  // 1. Auth Login
  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email e password richiesti" });
    }

    // Check for admin credentials
    if (email === "admin@nutribrand.it" && password === "admin123") {
      return res.json({
        userType: "admin",
        user: {
          id: "admin",
          nomePalestra: "Admin Giuseppe",
          nomeTitolare: "Giuseppe Deiana",
          email: "admin@nutribrand.it"
        }
      });
    }

    // Check for Gym credentials in Firestore
    try {
      const gyms = await getGyms();
      const gym = gyms.find(g => g.email.toLowerCase() === email.toLowerCase());
      if (gym) {
        if (gym.password === password) {
          if (gym.statoAccount === "Inattivo") {
            return res.status(403).json({ error: "L'account della palestra è disattivato. Contatta l'amministratore (Giuseppe) per sbloccare l'accesso o pagare la quota di attivazione." });
          }
          return res.json({
            userType: "gym",
            user: gym
          });
        } else {
          return res.status(401).json({ error: "Password errata" });
        }
      }
    } catch (err: any) {
      return res.status(500).json({ error: "Errore durante il caricamento delle palestre: " + err.message });
    }

    return res.status(404).json({ error: "Nessuna palestra trovata con questo indirizzo email o credenziali errate" });
  });

  // 2. Gyms API
  app.get("/api/gyms", async (req, res) => {
    try {
      const gyms = await getGyms();
      res.json(gyms);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/gyms", async (req, res) => {
    const { nomePalestra, nomeTitolare, email, password, telefono, indirizzoSpedizione, logoUrl, statoAccount } = req.body;
    
    if (!nomePalestra || !nomeTitolare || !email || !password || !indirizzoSpedizione) {
      return res.status(400).json({ error: "Dati obbligatori mancanti" });
    }

    try {
      const gyms = await getGyms();
      // Check if email already registered
      if (gyms.some(g => g.email.toLowerCase() === email.toLowerCase())) {
        return res.status(400).json({ error: "Un'altra palestra è già registrata con questa email" });
      }

      const newGym: Gym = {
        id: "gym-" + Date.now(),
        nomePalestra,
        nomeTitolare,
        email,
        password,
        telefono: telefono || "",
        indirizzoSpedizione,
        logoUrl: logoUrl || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=80&auto=format&fit=crop",
        statoAccount: statoAccount || "Inattivo"
      };

      await addGym(newGym);
      res.status(210).json(newGym);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch("/api/gyms/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const updatedGym = await updateGym(id, req.body);
      res.json(updatedGym);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 3. Products API
  app.get("/api/products", async (req, res) => {
    try {
      const products = await getProducts();
      res.json(products);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 4. Orders API
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await getOrders();
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders", async (req, res) => {
    const { gymId, items } = req.body;
    
    if (!gymId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Ordine vuoto o dati palestra mancanti" });
    }

    try {
      const gyms = await getGyms();
      const gym = gyms.find(g => g.id === gymId);
      if (!gym) {
        return res.status(404).json({ error: "Palestra non trovata" });
      }

      // Verify account status
      if (gym.statoAccount === "Inattivo") {
        return res.status(403).json({ error: "L'account della palestra è disattivato. Impossibile inoltrare ordini." });
      }

      const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      let total = 0;

      const products = await getProducts();
      const orderItems: OrderItem[] = items.map((cartItem: any) => {
        const product = products.find(p => p.id === cartItem.productId);
        if (!product) {
          throw new Error(`Prodotto ${cartItem.productId} non trovato`);
        }
        const itemTotal = product.prezzoFabbricaScontato * cartItem.quantita;
        total += itemTotal;

        return {
          id: "item-" + Math.floor(Math.random() * 100000),
          orderId: orderId,
          productId: product.id,
          nomeProdotto: product.nomeProdotto,
          prezzoUnitario: product.prezzoFabbricaScontato,
          quantita: cartItem.quantita
        };
      });

      // Save order to Firestore
      const newOrder: Order = {
        id: orderId,
        gymId: gym.id,
        gymNome: gym.nomePalestra,
        gymLogoUrl: gym.logoUrl,
        data: new Date().toISOString(),
        statoOrdine: "In Attesa di Bonifico",
        totale: parseFloat(total.toFixed(2)),
        items: orderItems
      };

      await addOrder(newOrder);

      // --- GENERATE NOTIFICATIONS & SIMULATED EMAILS ---
      
      // Email to Admin (Giuseppe)
      const emailAdminBody = `
Ciao Giuseppe,
La palestra "${gym.nomePalestra}" (Gestita da: ${gym.nomeTitolare}) ha appena inviato un nuovo ordine sul tuo portale B2B.

Riepilogo dell'ordine #${orderId}:
--------------------------------------------------
${orderItems.map(item => `- ${item.nomeProdotto} x ${item.quantita} (${item.prezzoUnitario.toFixed(2)}€/cad) - Totale: ${(item.prezzoUnitario * item.quantita).toFixed(2)}€`).join("\n")}
--------------------------------------------------
TOTALE DELL'ORDINE: ${newOrder.totale.toFixed(2)}€

DATI PALESTRA:
- Titolare: ${gym.nomeTitolare}
- Telefono: ${gym.telefono}
- Indirizzo di Spedizione: ${gym.indirizzoSpedizione}
- Email della palestra: ${gym.email}
- Logo personalizzato: ${gym.logoUrl}

ISTRUZIONI PER TE:
1. Verifica la ricezione del bonifico di ${newOrder.totale.toFixed(2)}€ sul tuo conto.
2. Controlla la causale corretta: "Ordine #${orderId} - ${gym.nomePalestra}"
3. Una volta ricevuto il pagamento, inoltra l'ordine al fornitore tedesco per la spedizione diretta con i file del logo della palestra (prodotto di qualità tedesca).
4. Aggiorna lo stato dell'ordine a "Pagato" e poi "Spedito" per aggiornare la palestra in tempo reale.
      `;

      const adminEmail: EmailLog = {
        id: "email-" + Date.now() + "-1",
        timestamp: new Date().toISOString(),
        destinatario: "giuseppedeiana.info@gmail.com",
        tipo: "Notifica Amministratore",
        oggetto: `[NUOVO ORDINE B2B] Ordine #${orderId} - Ricevuto da ${gym.nomePalestra}`,
        corpo: emailAdminBody.trim()
      };

      // Email to Gym (Customer)
      const emailGymBody = `
Gentile ${gym.nomeTitolare},
ti confermiamo che l'ordine #${orderId} inviato da "${gym.nomePalestra}" è stato ricevuto con successo!

Il tuo ordine è attualmente in stato: "IN ATTESA DI BONIFICO BANCARIO".

Riepilogo dell'ordine:
--------------------------------------------------
${orderItems.map(item => `- ${item.nomeProdotto} x ${item.quantita} (${item.prezzoUnitario.toFixed(2)}€/cad) - Totale: ${(item.prezzoUnitario * item.quantita).toFixed(2)}€`).join("\n")}
--------------------------------------------------
TOTALE DA PAGARE: ${newOrder.totale.toFixed(2)}€

COORDINATE PER IL BONIFICO BANCARIO:
- Beneficiario: Giuseppe Deiana
- Banca: UniCredit Banca S.p.A.
- IBAN: IT89 A 12345 67890 123456789012
- CAUSALE DA INSERIRE (FONDAMENTALE): Ordine #${orderId} - ${gym.nomePalestra}

Spediremo la merce direttamente al tuo indirizzo registrato senza ordine minimo (Formula No MOQ) non appena avremo verificato l'accredito del bonifico bancario (solitamente 1-2 giorni lavorativi).

Grazie per la tua fiducia nel nostro servizio di integratori in white-label.

Cordiali saluti,
Giuseppe Deiana B2B White-Label Supplements
      `;

      const gymEmail: EmailLog = {
        id: "email-" + Date.now() + "-2",
        timestamp: new Date().toISOString(),
        destinatario: gym.email,
        tipo: "Conferma Cliente",
        oggetto: `Conferma dell'Ordine #${orderId} - B2B White-Label Supplements`,
        corpo: emailGymBody.trim()
      };

      // Write logs to Firestore
      await addEmailLog(adminEmail);
      await addEmailLog(gymEmail);

      res.status(201).json({
        order: newOrder,
        emailsSent: [adminEmail, gymEmail]
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch("/api/orders/:id", async (req, res) => {
    const { id } = req.params;
    const { statoOrdine } = req.body;
    
    if (!statoOrdine) {
      return res.status(400).json({ error: "Stato ordine richiesto" });
    }

    try {
      const updatedOrder = await updateOrder(id, { statoOrdine });
      const gyms = await getGyms();
      const gym = gyms.find(g => g.id === updatedOrder.gymId);
      
      if (gym) {
        const emailUpdateBody = `
Gentile ${gym.nomeTitolare},
ti informiamo che lo stato del tuo ordine #${updatedOrder.id} su B2B White-Label Supplements è stato aggiornato.

Nuovo Stato dell'ordine: ${statoOrdine.toUpperCase()}

Riepilogo:
- Palestra: ${gym.nomePalestra}
- Totale: ${updatedOrder.totale.toFixed(2)}€
- Data: ${new Date(updatedOrder.data).toLocaleDateString()}

${statoOrdine === 'Pagato' ? 'Abbiamo ricevuto il tuo bonifico bancario. Stiamo preparando il tuo ordine per la spedizione e inviando i file del logo personalizzato al produttore!' : ''}
${statoOrdine === 'Spedito' ? 'La merce è stata affidata al corriere espresso tedesco e viaggia verso il vostro indirizzo. La consegna è prevista in 3-4 giorni lavorativi.' : ''}

Grazie ancora per aver scelto il nostro servizio.

Cordiali saluti,
Giuseppe Deiana B2B White-Label Supplements
        `;

        const updateEmail: EmailLog = {
          id: "email-" + Date.now() + "-update",
          timestamp: new Date().toISOString(),
          destinatario: gym.email,
          tipo: "Conferma Cliente",
          oggetto: `Aggiornamento Stato Ordine #${updatedOrder.id} -> ${statoOrdine}`,
          corpo: emailUpdateBody.trim()
        };
        await addEmailLog(updateEmail);
      }

      res.json(updatedOrder);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 5. Emails API
  app.get("/api/email-logs", async (req, res) => {
    try {
      const emails = await getEmailLogs();
      res.json(emails);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/email-logs/clear", async (req, res) => {
    try {
      await clearEmailLogs();
      res.json({ message: "Logs cancellati con successo" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Mount Vite middleware for asset serving in dev, and static handler in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    const region = process.env.CLOUD_REGION || "us-west1";
    console.log(`B2B Portal server is running on http://localhost:${PORT} in region: ${region} (United States)`);
  });
}

startServer();
