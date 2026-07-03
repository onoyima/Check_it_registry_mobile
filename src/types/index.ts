export type UserRole = 'user' | 'business' | 'admin' | 'lea' | 'super_admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  region?: string;
  avatar_url?: string;
  is_kyc_verified?: boolean;
  kyc_status?: 'pending' | 'verified' | 'rejected' | 'not_submitted';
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
  storage?: string;
  status: DeviceStatus;
  is_verified: boolean;
  image_url?: string;
  reports?: any[];
  created_at: string;
}

export type DeviceStatus = 'registered' | 'stolen' | 'lost' | 'found' | 'transferred' | 'active' | 'sold' | 'cancelled';

export interface MarketplaceListing {
  id: string;
  device_id: string;
  seller_id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  condition?: string;
  brand?: string;
  model?: string;
  status: ListingStatus;
  seller?: { id: string; name: string; email: string };
  created_at: string;
}

export type ListingStatus = 'active' | 'sold' | 'cancelled' | 'pending';

export interface CartItem {
  id: string;
  listing_id: string;
  listing: MarketplaceListing;
  quantity: number;
  added_at: string;
}

export interface Report {
  id: string;
  device_id: string;
  reporter_id: string;
  type: 'theft' | 'loss' | 'found' | 'stolen';
  status: ReportStatus;
  description: string;
  case_id?: string;
  device?: Device;
  created_at: string;
}

export type ReportStatus = 'open' | 'investigating' | 'resolved' | 'closed' | 'pending';

export interface Transaction {
  id: string;
  user_id: string;
  type: string;
  amount: number;
  status: TransactionStatus;
  reference: string;
  created_at: string;
}

export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'mobile_money' | 'paystack' | 'stripe';
  label: string;
  is_default: boolean;
  details?: Record<string, string>;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'report' | 'transfer' | 'marketplace' | 'device' | 'alert' | 'system';
  is_read: boolean;
  created_at: string;
}

export interface Message {
  id: string;
  listing_id: string;
  sender_id: string;
  sender_name?: string;
  message: string;
  created_at: string;
}

export interface Transfer {
  id: string;
  device_id: string;
  from_user_id: string;
  to_user_email: string;
  status: TransferStatus;
  device?: Device;
  created_at: string;
}

export type TransferStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'completed';

export interface DashboardStats {
  total_devices: number;
  verified_devices: number;
  lost_devices: number;
  found_devices: number;
  pending_reports: number;
  active_listings?: number;
  total_reports?: number;
  resolved_cases?: number;
  flagged_devices?: number;
  sold?: number;
  revenue?: number;
  pending_orders?: number;
}

export interface DeviceResult {
  id: number;
  brand: string;
  model: string;
  status: string;
  is_verified: boolean;
  imei?: string;
  color?: string;
  storage?: string;
}

export interface KYCData {
  nin: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  photo?: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface SystemSettings {
  maintenance_mode?: boolean;
  allow_registration?: boolean;
  require_verification?: boolean;
  [key: string]: any;
}

export interface Preferences {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  language?: string;
  dark_mode?: boolean;
}
