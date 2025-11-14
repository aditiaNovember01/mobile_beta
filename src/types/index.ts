export interface Transaction {
  id2220026: number;
  user_id2220026: number;
  tanggal2220026: string;
  uang2220026: number;
  keterangan2220026: string;
  gambar2220026: string | null;
  status2220026: 'masuk' | 'keluar';
}

export type TransactionFormData = Omit<Transaction, 'id2220026'>;

export interface User {
  id2220026: number;
  username2220026: string;
  email2220026: string;
  password2220026: string;
  nama2220026: string;
}

