export interface Gym {
  id: string;
  nomePalestra: string;
  nomeTitolare: string;
  email: string;
  password?: string;
  telefono: string;
  indirizzoSpedizione: string;
  logoUrl: string;
  statoAccount: 'Attivo' | 'Inattivo';
}

export interface Product {
  id: string;
  nomeProdotto: string;
  descrizione: string;
  prezzoFabbricaListino: number; // Price before discount
  prezzoFabbricaScontato: number; // 5% off price
  immagineUrl: string;
  pdfCertificatoUrl: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  nomeProdotto: string;
  prezzoUnitario: number;
  quantita: number;
}

export interface Order {
  id: string;
  gymId: string;
  gymNome: string;
  gymLogoUrl: string;
  data: string;
  statoOrdine: 'Ricevuto' | 'In Attesa di Bonifico' | 'Pagato' | 'Spedito';
  totale: number;
  items: OrderItem[];
}

export interface EmailLog {
  id: string;
  timestamp: string;
  destinatario: string;
  tipo: 'Notifica Amministratore' | 'Conferma Cliente';
  oggetto: string;
  corpo: string;
}
