import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSearchbar,
  IonFab,
  IonFabButton,
  IonIcon,
  IonAlert
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionList } from '../components/TransactionList';
import { Transaction } from '../types';
import './Transactions.css';

const Transactions: React.FC = () => {
  const { transactions, loading, refresh, deleteTransaction } = useTransactions();
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [searchText, setSearchText] = useState('');
  const [deleteAlert, setDeleteAlert] = useState<{ show: boolean; id: number | null }>({
    show: false,
    id: null
  });
  const history = useHistory();

  const handleRefresh = async (event: CustomEvent) => {
    await refresh();
    event.detail.complete();
  };

  const handleDelete = async () => {
    if (deleteAlert.id) {
      await deleteTransaction(deleteAlert.id);
      setDeleteAlert({ show: false, id: null });
    }
  };

  const handleEdit = (transaction: Transaction) => {
    history.push(`/edit/${transaction.id}`);
  };

  const filteredTransactions = transactions.filter((t) => {
    if (filter !== 'all' && t.type !== filter) return false;
    
    if (searchText) {
      const search = searchText.toLowerCase();
      return (
        t.category.toLowerCase().includes(search) ||
        (t.description && t.description.toLowerCase().includes(search))
      );
    }
    
    return true;
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Transacciones</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment
            value={filter}
            onIonChange={(e) => setFilter(e.detail.value as 'all' | 'income' | 'expense')}
          >
            <IonSegmentButton value="all">
              <IonLabel>Todas</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="income">
              <IonLabel>Ingresos</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="expense">
              <IonLabel>Gastos</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <IonSearchbar
          value={searchText}
          onIonChange={(e) => setSearchText(e.detail.value || '')}
          placeholder="Buscar por categoría o descripción"
          debounce={300}
          className="search-bar"
        />

        {loading ? (
          <div className="loading-container">
            <IonSpinner name="crescent" />
            <p>Cargando transacciones...</p>
          </div>
        ) : (
          <>
            <div className="results-count">
              {filteredTransactions.length} transacción(es)
            </div>
            <TransactionList
              transactions={filteredTransactions}
              onDelete={(id) => setDeleteAlert({ show: true, id })}
              onEdit={handleEdit}
              showActions={true}
            />
          </>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton routerLink="/add">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <IonAlert
          isOpen={deleteAlert.show}
          onDidDismiss={() => setDeleteAlert({ show: false, id: null })}
          header="Eliminar Transacción"
          message="¿Estás seguro de que deseas eliminar esta transacción?"
          buttons={[
            { text: 'Cancelar', role: 'cancel' },
            { text: 'Eliminar', role: 'destructive', handler: handleDelete }
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Transactions;
