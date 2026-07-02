export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'business' | 'admin' | 'lea';
  region?: string;
  created_at: string;
}

export interface Device {
  id: string;
  user_id: string;
  imei?: string;
  serial_number?: string;
  brand: string;
  model: string;
  type?: string;
  color?: string;
  year?: number;
  status: 'registered' | 'stolen' | 'lost' | 'found' | 'transferred';
  is_verified: boolean;
  created_at: string;
}

export interface MarketplaceListing {
  id: string;
  device_id: string;
  seller_id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  status: 'active' | 'sold' | 'cancelled';
  created_at: string;
}

export interface Report {
  id: string;
  device_id: string;
  reporter_id: string;
  type: 'theft' | 'loss' | 'found';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  description: string;
  case_id?: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: string;
  amount: number;
  status: string;
  reference: string;
  created_at: string;
}
