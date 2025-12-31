export interface Transaction {
  id?: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at?: string;
}

export interface Balance {
  income: number;
  expense: number;
}

export const EXPENSE_CATEGORIES = [
  'Compras',
  'Servicios',
  'Nómina',
  'Alquiler',
  'Transporte',
  'Impuestos',
  'Suministros',
  'Mantenimiento',
  'Publicidad',
  'Otros'
];

export const INCOME_CATEGORIES = [
  'Ventas',
  'Servicios',
  'Comisiones',
  'Otros Ingresos'
];
