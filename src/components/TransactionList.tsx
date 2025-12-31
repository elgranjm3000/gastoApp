import React from 'react';
import {
  IonList,
  IonItem,
  IonLabel,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonIcon,
  IonBadge
} from '@ionic/react';
import { trashOutline, createOutline } from 'ionicons/icons';
import { Transaction } from '../types';
import './TransactionList.css';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete?: (id: number) => void;
  onEdit?: (transaction: Transaction) => void;
  showActions?: boolean;
}

const categoryIcons: { [key: string]: string } = {
  'Compras': '🛒',
  'Servicios': '🔧',
  'Nómina': '👥',
  'Alquiler': '🏠',
  'Transporte': '🚗',
  'Impuestos': '📋',
  'Suministros': '📦',
  'Mantenimiento': '🔨',
  'Publicidad': '📢',
  'Ventas': '💰',
  'Comisiones': '💵',
  'Otros Ingresos': '📈',
  'Otros': '📝'
};

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onDelete,
  onEdit,
  showActions = true
}) => {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString + 'T00:00:00');
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoy';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ayer';
    }

    return date.toLocaleDateString('es-VE', {
      day: 'numeric',
      month: 'short'
    });
  };

  const getCategoryIcon = (category: string): string => {
    return categoryIcons[category] || '📝';
  };

  const groupedTransactions = transactions.reduce((groups, transaction) => {
    const date = transaction.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
    return groups;
  }, {} as { [key: string]: Transaction[] });

  if (transactions.length === 0) {
    return (
      <div className="empty-list">
        <span className="empty-icon">📊</span>
        <p>No hay transacciones</p>
        <small>Agrega tu primer ingreso o gasto</small>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      {Object.entries(groupedTransactions).map(([date, txns]) => (
        <div key={date} className="transaction-group">
          <div className="group-header">
            <span className="group-date">{formatDate(date)}</span>
            <span className="group-count">{txns.length} mov.</span>
          </div>
          <IonList>
            {txns.map((transaction) => (
              showActions ? (
                <IonItemSliding key={transaction.id}>
                  <IonItem className="transaction-item">
                    <div className="transaction-icon" slot="start">
                      {getCategoryIcon(transaction.category)}
                    </div>
                    <IonLabel>
                      <h2>{transaction.category}</h2>
                      <p>{transaction.description || 'Sin descripción'}</p>
                    </IonLabel>
                    <div slot="end" className="transaction-amount">
                      <span className={transaction.type === 'income' ? 'income' : 'expense'}>
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </span>
                      <IonBadge className={`type-badge ${transaction.type}`}>
                        {transaction.type === 'income' ? 'Ingreso' : 'Gasto'}
                      </IonBadge>
                    </div>
                  </IonItem>
                  <IonItemOptions side="end">
                    {onEdit && (
                      <IonItemOption color="primary" onClick={() => onEdit(transaction)}>
                        <IonIcon slot="icon-only" icon={createOutline} />
                      </IonItemOption>
                    )}
                    {onDelete && transaction.id && (
                      <IonItemOption color="danger" onClick={() => onDelete(transaction.id!)}>
                        <IonIcon slot="icon-only" icon={trashOutline} />
                      </IonItemOption>
                    )}
                  </IonItemOptions>
                </IonItemSliding>
              ) : (
                <IonItem key={transaction.id} className="transaction-item">
                  <div className="transaction-icon" slot="start">
                    {getCategoryIcon(transaction.category)}
                  </div>
                  <IonLabel>
                    <h2>{transaction.category}</h2>
                    <p>{transaction.description || 'Sin descripción'}</p>
                  </IonLabel>
                  <div slot="end" className="transaction-amount">
                    <span className={transaction.type === 'income' ? 'income' : 'expense'}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </span>
                  </div>
                </IonItem>
              )
            ))}
          </IonList>
        </div>
      ))}
    </div>
  );
};
