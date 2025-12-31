import { useState, useEffect, useCallback } from 'react';
import { databaseService } from '../database/DatabaseService';
import { Transaction, Balance } from '../types';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState<Balance>({ income: 0, expense: 0 });
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initDB = async () => {
      try {
        await databaseService.init();
        setInitialized(true);
        setError(null);
      } catch (err) {
        console.error('Error inicializando DB:', err);
        setError('Error al inicializar la base de datos');
        setLoading(false);
      }
    };
    initDB();
  }, []);

  const loadData = useCallback(async () => {
    if (!initialized) return;
    
    try {
      setLoading(true);
      const [txns, bal] = await Promise.all([
        databaseService.getTransactions(),
        databaseService.getBalance()
      ]);
      setTransactions(txns);
      setBalance(bal);
      setError(null);
    } catch (err) {
      console.error('Error cargando datos:', err);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  }, [initialized]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addTransaction = async (transaction: Transaction): Promise<boolean> => {
    try {
      await databaseService.addTransaction(transaction);
      await loadData();
      return true;
    } catch (err) {
      console.error('Error agregando transacción:', err);
      setError('Error al guardar la transacción');
      return false;
    }
  };

  const updateTransaction = async (transaction: Transaction): Promise<boolean> => {
    try {
      await databaseService.updateTransaction(transaction);
      await loadData();
      return true;
    } catch (err) {
      console.error('Error actualizando transacción:', err);
      setError('Error al actualizar la transacción');
      return false;
    }
  };

  const deleteTransaction = async (id: number): Promise<boolean> => {
    try {
      await databaseService.deleteTransaction(id);
      await loadData();
      return true;
    } catch (err) {
      console.error('Error eliminando transacción:', err);
      setError('Error al eliminar la transacción');
      return false;
    }
  };

  const getTransactionById = async (id: number): Promise<Transaction | null> => {
    try {
      return await databaseService.getTransactionById(id);
    } catch (err) {
      console.error('Error obteniendo transacción:', err);
      return null;
    }
  };

  const getExpensesByCategory = async (): Promise<{ category: string; total: number }[]> => {
    try {
      return await databaseService.getExpensesByCategory();
    } catch (err) {
      console.error('Error obteniendo gastos por categoría:', err);
      return [];
    }
  };

  const getMonthlyTotals = async (year: number): Promise<{ month: number; income: number; expense: number }[]> => {
    try {
      return await databaseService.getMonthlyTotals(year);
    } catch (err) {
      console.error('Error obteniendo totales mensuales:', err);
      return [];
    }
  };

  return {
    transactions,
    balance,
    loading,
    error,
    initialized,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
    getExpensesByCategory,
    getMonthlyTotals,
    refresh: loadData
  };
}
