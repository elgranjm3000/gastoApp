import React from 'react';
import { IonCard, IonCardContent, IonGrid, IonRow, IonCol } from '@ionic/react';
import './BalanceCard.css';

interface BalanceCardProps {
  income: number;
  expense: number;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ income, expense }) => {
  const balance = income - expense;

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <IonCard className="balance-card">
      <IonCardContent>
        <div className="balance-main">
          <span className="balance-label">Balance Total</span>
          <span className={`balance-amount ${balance >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(balance)}
          </span>
        </div>

        <IonGrid>
          <IonRow>
            <IonCol>
              <div className="balance-item">
                <div className="balance-icon income">↑</div>
                <div className="balance-info">
                  <span className="balance-item-label">Ingresos</span>
                  <span className="balance-item-amount income">
                    {formatCurrency(income)}
                  </span>
                </div>
              </div>
            </IonCol>
            <IonCol>
              <div className="balance-item">
                <div className="balance-icon expense">↓</div>
                <div className="balance-info">
                  <span className="balance-item-label">Gastos</span>
                  <span className="balance-item-amount expense">
                    {formatCurrency(expense)}
                  </span>
                </div>
              </div>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonCardContent>
    </IonCard>
  );
};
