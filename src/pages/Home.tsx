import React from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonText
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useTransactions } from '../hooks/useTransactions';
import { BalanceCard } from '../components/BalanceCard';
import { TransactionList } from '../components/TransactionList';
import './Home.css';

const Home: React.FC = () => {
  const { transactions, balance, loading, error, refresh } = useTransactions();
  const recentTransactions = transactions.slice(0, 10);

  const handleRefresh = async (event: CustomEvent) => {
    await refresh();
    event.detail.complete();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>GastosApp</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">GastosApp</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {loading ? (
          <div className="loading-container">
            <IonSpinner name="crescent" />
            <p>Cargando datos...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <IonText color="danger">
              <p>{error}</p>
            </IonText>
          </div>
        ) : (
          <>
            <BalanceCard income={balance.income} expense={balance.expense} />
            
            <div className="section-header">
              <h2>Últimos Movimientos</h2>
              {transactions.length > 10 && (
                <IonFabButton color="primary" routerLink="/transactions">
                  Ver todos
                </IonFabButton>
              )}
            </div>

            <TransactionList 
              transactions={recentTransactions} 
              showActions={false}
            />
          </>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton routerLink="/add">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default Home;
