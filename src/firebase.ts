import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  writeBatch,
  query,
  orderBy
} from "firebase/firestore";
import fs from "fs";
import path from "path";
import { Gym, Product, Order, EmailLog } from "./types";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null, // Since we are backend operations, no client-side user context here
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let dbInstance: any = null;

export function getFirebaseDB() {
  if (!dbInstance) {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(configPath)) {
      throw new Error(`Firebase configuration file not found at ${configPath}. Please ensure Firebase is setup.`);
    }
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    const app = initializeApp(config);
    dbInstance = getFirestore(app, config.firestoreDatabaseId);
  }
  return dbInstance;
}

// Default Seed Data
const initialProducts: Product[] = [
  {
    id: "prod-1",
    nomeProdotto: "Creatina Monoidrato 100% Pura 1kg",
    descrizione: "Creatina monoidrato micronizzata in polvere finissima, ideale per l'incremento delle prestazioni fisiche in serie ripetute ad alta intensità. White-label 100% neutra.",
    prezzoFabbricaListino: 9.26,
    prezzoFabbricaScontato: 8.80,
    immagineUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=400&auto=format&fit=crop",
    pdfCertificatoUrl: "#certificato-creatina"
  },
  {
    id: "prod-2",
    nomeProdotto: "Proteine concentrate del Siero del Latte (Whey) 1kg",
    descrizione: "Proteine concentrate (WPC) estratte a freddo ad altissimo valore biologico, solubilità istantanea. Gusto neutro o predisposto per aromatizzazione. White-label.",
    prezzoFabbricaListino: 19.00,
    prezzoFabbricaScontato: 18.05,
    immagineUrl: "https://images.unsplash.com/photo-1579758629938-03607ccdbaba?q=80&w=400&auto=format&fit=crop",
    pdfCertificatoUrl: "#certificato-proteine"
  },
  {
    id: "prod-3",
    nomeProdotto: "BCAA 2:1:1 Aminoacidi Ramificati 500g",
    descrizione: "Aminoacidi a catena ramificata di origine vegetale purissimi (L-Leucina, L-Isoleucina, L-Valina), ideali per il recupero muscolare. Formulazione solubile neutra.",
    prezzoFabbricaListino: 15.50,
    prezzoFabbricaScontato: 14.72,
    immagineUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=400&auto=format&fit=crop",
    pdfCertificatoUrl: "#certificato-bcaa"
  },
  {
    id: "prod-4",
    nomeProdotto: "Omega 3 Premium Concentrato 120 softgel",
    descrizione: "Acidi grassi EPA e DHA purificati tramite distillazione molecolare. Alta concentrazione, certificazione IFOS per assenza di metalli pesanti.",
    prezzoFabbricaListino: 12.00,
    prezzoFabbricaScontato: 11.40,
    immagineUrl: "https://images.unsplash.com/photo-1611926653458-09294b3142bf?q=80&w=400&auto=format&fit=crop",
    pdfCertificatoUrl: "#certificato-omega3"
  }
];

const initialGyms: Gym[] = [
  {
    id: "gym-1",
    nomePalestra: "Iron Temple Fitness",
    nomeTitolare: "Marco Rossi",
    email: "titolare@irontemple.it",
    password: "password123",
    telefono: "+39 345 6789101",
    indirizzoSpedizione: "Via Roma 42, Milano (MI) 20121",
    logoUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=80&auto=format&fit=crop",
    statoAccount: "Attivo"
  },
  {
    id: "gym-2",
    nomePalestra: "Olympia Club Gym",
    nomeTitolare: "Laura Bianchi",
    email: "info@olympiaclub.it",
    password: "password123",
    telefono: "+39 02 9876543",
    indirizzoSpedizione: "Corso Vittorio Emanuele II 110, Torino (TO) 10121",
    logoUrl: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=80&auto=format&fit=crop",
    statoAccount: "Attivo"
  },
  {
    id: "gym-3",
    nomePalestra: "Alpha Powerhouse",
    nomeTitolare: "Giovanni Neri",
    email: "titolare@alphapower.it",
    password: "password123",
    telefono: "+39 333 4445556",
    indirizzoSpedizione: "Viale Umbria 15, Roma (RM) 00185",
    logoUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=80&auto=format&fit=crop",
    statoAccount: "Inattivo"
  }
];

const initialOrders: Order[] = [
  {
    id: "ORD-1001",
    gymId: "gym-1",
    gymNome: "Iron Temple Fitness",
    gymLogoUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=80&auto=format&fit=crop",
    data: "2026-07-08T10:30:00Z",
    statoOrdine: "Pagato",
    totale: 456.10,
    items: [
      {
        id: "item-1",
        orderId: "ORD-1001",
        productId: "prod-1",
        nomeProdotto: "Creatina Monoidrato 100% Pura 1kg",
        prezzoUnitario: 8.80,
        quantita: 20
      },
      {
        id: "item-2",
        orderId: "ORD-1001",
        productId: "prod-2",
        nomeProdotto: "Proteine concentrate del Siero del Latte (Whey) 1kg",
        prezzoUnitario: 18.05,
        quantita: 10
      }
    ]
  },
  {
    id: "ORD-1002",
    gymId: "gym-2",
    gymNome: "Olympia Club Gym",
    gymLogoUrl: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=80&auto=format&fit=crop",
    data: "2026-07-09T14:15:00Z",
    statoOrdine: "In Attesa di Bonifico",
    totale: 268.50,
    items: [
      {
        id: "item-3",
        orderId: "ORD-1002",
        productId: "prod-2",
        nomeProdotto: "Proteine concentrate del Siero del Latte (Whey) 1kg",
        prezzoUnitario: 18.05,
        quantita: 10
      },
      {
        id: "item-4",
        orderId: "ORD-1002",
        productId: "prod-4",
        nomeProdotto: "Omega 3 Premium Concentrato 120 softgel",
        prezzoUnitario: 11.40,
        quantita: 15
      }
    ]
  }
];

// Seed Firestore DB helper
export async function seedDatabaseIfEmpty() {
  const db = getFirebaseDB();
  
  // 1. Seed Products
  try {
    const productsSnap = await getDocs(collection(db, "products"));
    if (productsSnap.empty) {
      console.log("Seeding products...");
      for (const p of initialProducts) {
        await setDoc(doc(db, "products", p.id), p);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "products");
  }

  // 2. Seed Gyms
  try {
    const gymsSnap = await getDocs(collection(db, "gyms"));
    if (gymsSnap.empty) {
      console.log("Seeding gyms...");
      for (const g of initialGyms) {
        await setDoc(doc(db, "gyms", g.id), g);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "gyms");
  }

  // 3. Seed Orders
  try {
    const ordersSnap = await getDocs(collection(db, "orders"));
    if (ordersSnap.empty) {
      console.log("Seeding orders...");
      for (const o of initialOrders) {
        await setDoc(doc(db, "orders", o.id), o);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "orders");
  }
}

// Firestore operations mapped to endpoints
export async function getProducts(): Promise<Product[]> {
  const db = getFirebaseDB();
  const path = "products";
  try {
    const snap = await getDocs(collection(db, path));
    const products: Product[] = [];
    snap.forEach((doc) => {
      products.push(doc.data() as Product);
    });
    return products;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function getGyms(): Promise<Gym[]> {
  const db = getFirebaseDB();
  const path = "gyms";
  try {
    const snap = await getDocs(collection(db, path));
    const gyms: Gym[] = [];
    snap.forEach((doc) => {
      gyms.push(doc.data() as Gym);
    });
    return gyms;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function addGym(gym: Gym): Promise<Gym> {
  const db = getFirebaseDB();
  const path = `gyms/${gym.id}`;
  try {
    await setDoc(doc(db, "gyms", gym.id), gym);
    return gym;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateGym(id: string, updates: Partial<Gym>): Promise<Gym> {
  const db = getFirebaseDB();
  const path = `gyms/${id}`;
  try {
    const docRef = doc(db, "gyms", id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      throw new Error("Gym not found");
    }
    const updated = { ...(snap.data() as Gym), ...updates };
    await setDoc(docRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function getOrders(): Promise<Order[]> {
  const db = getFirebaseDB();
  const path = "orders";
  try {
    const snap = await getDocs(collection(db, path));
    const orders: Order[] = [];
    snap.forEach((doc) => {
      orders.push(doc.data() as Order);
    });
    // Sort orders by data descending
    orders.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
    return orders;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function addOrder(order: Order): Promise<Order> {
  const db = getFirebaseDB();
  const path = `orders/${order.id}`;
  try {
    await setDoc(doc(db, "orders", order.id), order);
    return order;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order> {
  const db = getFirebaseDB();
  const path = `orders/${id}`;
  try {
    const docRef = doc(db, "orders", id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      throw new Error("Order not found");
    }
    const updated = { ...(snap.data() as Order), ...updates };
    await setDoc(docRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function getEmailLogs(): Promise<EmailLog[]> {
  const db = getFirebaseDB();
  const path = "emails";
  try {
    const snap = await getDocs(collection(db, path));
    const emails: EmailLog[] = [];
    snap.forEach((doc) => {
      emails.push(doc.data() as EmailLog);
    });
    // Sort emails by timestamp descending
    emails.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return emails;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function addEmailLog(email: EmailLog): Promise<EmailLog> {
  const db = getFirebaseDB();
  const path = `emails/${email.id}`;
  try {
    await setDoc(doc(db, "emails", email.id), email);
    return email;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function clearEmailLogs(): Promise<void> {
  const db = getFirebaseDB();
  const path = "emails";
  try {
    const snap = await getDocs(collection(db, path));
    const batch = writeBatch(db);
    snap.forEach((doc) => {
      batch.delete(doc.ref);
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
