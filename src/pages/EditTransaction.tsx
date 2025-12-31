import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonSpinner,
  useIonRouter,
  useIonToast
} from '@ionic/react';
import { useParams } from 'react-router-dom';
import { TransactionForm } from '../components/TransactionForm';
import { useTransactions } from '../hooks/useTransactions';
import { Transaction } from '../types';

const EditTransaction: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getTransactionById, updateTransaction } = useTransactions();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useIonRouter();
  const [presentToast] = useIonToast();

  useEffect(() => {
    const loadTransaction = async () => {
      if (id) {
        const txn = await getTransactionById(parseInt(id));
        setTransaction(txn);
      }
      setLoading(false);
    };
    loadTransaction();
  }, [id, getTransactionById]);

  const handleSubmit = async (updatedTransaction: Transaction): Promise<boolean> => {
    const success = await updateTransaction(updatedTransaction);
    
    if (success) {
      presentToast({
        message: 'Transacción actualizada correctamente',
        duration: 2000,
        position: 'bottom',
        color: 'success'
      });
      router.goBack();
    } else {
      presentToast({
        message: 'Error al actualizar la transacción',
        duration: 2000,
        position: 'bottom',
        color: 'danger'
      });
    }
    
    return success;
  };

  const handleCancel = () => {
    router.goBack();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/transactions" text="Volver" />
          </IonButtons>
          <IonTitle>Editar Transacción</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {loading ? (
          <div className="loading-container">
            <IonSpinner name="crescent" />
            <p>Cargando...</p>
          </div>
        ) : transaction ? (
          <TransactionForm
            onSubmit={handleSubmit}
            initialData={transaction}
            onCancel={handleCancel}
          />
        ) : (
          <div className="error-container">
            <p>Transacción no encontrada</p>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default EditTransaction;
