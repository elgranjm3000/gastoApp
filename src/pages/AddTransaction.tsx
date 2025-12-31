import React from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  useIonRouter,
  useIonToast
} from '@ionic/react';
import { TransactionForm } from '../components/TransactionForm';
import { useTransactions } from '../hooks/useTransactions';
import { Transaction } from '../types';

const AddTransaction: React.FC = () => {
  const { addTransaction } = useTransactions();
  const router = useIonRouter();
  const [presentToast] = useIonToast();

  const handleSubmit = async (transaction: Transaction): Promise<boolean> => {
    const success = await addTransaction(transaction);
    
    if (success) {
      presentToast({
        message: `${transaction.type === 'income' ? 'Ingreso' : 'Gasto'} registrado correctamente`,
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      router.goBack();
    } else {
      presentToast({
        message: 'Error al guardar la transacción',
        duration: 2000,
        position: 'bottom',
        color: 'danger'
      });
    }
    
    return success;
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" text="Volver" />
          </IonButtons>
          <IonTitle>Nueva Transacción</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <TransactionForm onSubmit={handleSubmit} />
      </IonContent>
    </IonPage>
  );
};

export default AddTransaction;
