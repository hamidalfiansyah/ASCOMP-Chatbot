export type ServiceStatus = 
  | 'Menunggu Antrean'
  | 'Sedang Dicek'
  | 'Dalam Perbaikan'
  | 'Selesai & Siap Diambil';

export interface ServiceRecord {
  id: string;
  receiptNumber: string;
  customerName: string;
  customerPhone: string;
  deviceType: 'Smartphone';
  deviceModel: string;
  issueDescription: string;
  status: ServiceStatus;
  estimatedCost: string;
  estimatedTime: string;
  technicianNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  serviceData?: ServiceRecord | null;
  suggestions?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
}

export interface TariffItem {
  id: string;
  category: 'Software' | 'Hardware' | 'Konektor & Audio' | 'Tombol & Kamera' | 'Mesin & Berat';
  name: string;
  description: string;
  price: string;
  estimatedTime: string;
}
