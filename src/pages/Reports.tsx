import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonItem
} from '@ionic/react';
import { useTransactions } from '../hooks/useTransactions';
import './Reports.css';

const Reports: React.FC = () => {
  const { balance, loading, refresh, getExpensesByCategory, getMonthlyTotals } = useTransactions();
  const [expensesByCategory, setExpensesByCategory] = useState<{ category: string; total: number }[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: number; income: number; expense: number }[]>([]);

  useEffect(() => {
    const loadReportData = async () => {
      const [categories, monthly] = await Promise.all([
        getExpensesByCategory(),
        getMonthlyTotals(new Date().getFullYear())
      ]);
      setExpensesByCategory(categories);
      setMonthlyData(monthly);
    };
    loadReportData();
  }, [getExpensesByCategory, getMonthlyTotals]);

  const handleRefresh = async (event: CustomEvent) => {
    await refresh();
    const [categories, monthly] = await Promise.all([
      getExpensesByCategory(),
      getMonthlyTotals(new Date().getFullYear())
    ]);
    setExpensesByCategory(categories);
    setMonthlyData(monthly);
    event.detail.complete();
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getMonthName = (month: number): string => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return months[month - 1];
  };

  const totalExpenses = expensesByCategory.reduce((sum, cat) => sum + cat.total, 0);

  const getCategoryPercentage = (total: number): number => {
    if (totalExpenses === 0) return 0;
    return (total / totalExpenses) * 100;
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Reportes</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {loading ? (
          <div className="loading-container">
            <IonSpinner name="crescent" />
            <p>Cargando reportes...</p>
          </div>
        ) : (
          <>
            <IonCard className="summary-card">
              <IonCardHeader>
                <IonCardTitle>Resumen General</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="summary-label">Ingresos</span>
                    <span className="summary-value income">{formatCurrency(balance.income)}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Gastos</span>
                    <span className="summary-value expense">{formatCurrency(balance.expense)}</span>
                  </div>
                  <div className="summary-item full-width">
                    <span className="summary-label">Balance Neto</span>
                    <span className={`summary-value ${balance.income - balance.expense >= 0 ? 'income' : 'expense'}`}>
                      {formatCurrency(balance.income - balance.expense)}
                    </span>
                  </div>
                </div>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Gastos por Categoría</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                {expensesByCategory.length === 0 ? (
                  <p className="no-data">No hay gastos registrados</p>
                ) : (
                  <div className="category-list">
                    {expensesByCategory.map((cat) => (
                      <div key={cat.category} className="category-item">
                        <div className="category-info">
                          <span className="category-name">{cat.category}</span>
                          <span className="category-amount">{formatCurrency(cat.total)}</span>
                        </div>
                        <div className="category-bar-container">
                          <div
                            className="category-bar"
                            style={{ width: `${getCategoryPercentage(cat.total)}%` }}
                          />
                        </div>
                        <span className="category-percentage">
                          {getCategoryPercentage(cat.total).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Resumen Mensual {new Date().getFullYear()}</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                {monthlyData.length === 0 ? (
                  <p className="no-data">No hay datos mensuales</p>
                ) : (
                  <IonList>
                    {monthlyData.map((data) => (
                      <IonItem key={data.month} className="monthly-item">
                        <div className="monthly-info">
                          <span className="month-name">{getMonthName(data.month)}</span>
                          <div className="monthly-values">
                            <span className="monthly-income">+{formatCurrency(data.income)}</span>
                            <span className="monthly-expense">-{formatCurrency(data.expense)}</span>
                          </div>
                        </div>
                        <span 
                          slot="end" 
                          className={`monthly-balance ${data.income - data.expense >= 0 ? 'positive' : 'negative'}`}
                        >
                          {formatCurrency(data.income - data.expense)}
                        </span>
                      </IonItem>
                    ))}
                  </IonList>
                )}
              </IonCardContent>
            </IonCard>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Reports;
