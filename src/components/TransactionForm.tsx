import React, { useState, useEffect } from 'react';
import {
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonSegment,
  IonSegmentButton,
  IonDatetime,
  IonModal,
  IonTextarea,
  IonIcon,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonContent
} from '@ionic/react';
import { calendarOutline } from 'ionicons/icons';
import { Transaction, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types';
import './TransactionForm.css';

interface TransactionFormProps {
  onSubmit: (transaction: Transaction) => Promise<boolean>;
  initialData?: Transaction | null;
  onCancel?: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  onSubmit,
  initialData,
  onCancel
}) => {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(initialData.amount.toString());
      setCategory(initialData.category);
      setDescription(initialData.description || '');
      setDate(initialData.date + 'T00:00:00');
    }
  }, [initialData]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    if (!initialData) {
      setCategory('');
    }
  }, [type, initialData]);

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Ingresa un monto válido');
      return;
    }
    if (!category) {
      alert('Selecciona una categoría');
      return;
    }

    setIsSubmitting(true);

    const transaction: Transaction = {
      ...(initialData?.id && { id: initialData.id }),
      type,
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date: date.split('T')[0]
    };

    const success = await onSubmit(transaction);

    if (success && !initialData) {
      setAmount('');
      setCategory('');
      setDescription('');
      setDate(new Date().toISOString());
    }

    setIsSubmitting(false);
  };

  const formatDate = (dateString: string): string => {
    const d = new Date(dateString);
    return d.toLocaleDateString('es-VE', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="transaction-form">
      <IonSegment
        value={type}
        onIonChange={(e) => setType(e.detail.value as 'income' | 'expense')}
        className="type-segment"
      >
        <IonSegmentButton value="expense">
          <IonLabel>Gasto</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="income">
          <IonLabel>Ingreso</IonLabel>
        </IonSegmentButton>
      </IonSegment>

      <IonItem className="form-item">
        <IonLabel position="stacked">Monto ($)</IonLabel>
        <IonInput
          type="number"
          inputMode="decimal"
          placeholder="0.00"
          value={amount}
          onIonChange={(e) => setAmount(e.detail.value || '')}
          className="amount-input"
        />
      </IonItem>

      <IonItem className="form-item">
        <IonLabel position="stacked">Categoría</IonLabel>
        <IonSelect
          value={category}
          placeholder="Seleccionar categoría"
          onIonChange={(e) => setCategory(e.detail.value)}
          interface="action-sheet"
        >
          {categories.map((cat) => (
            <IonSelectOption key={cat} value={cat}>
              {cat}
            </IonSelectOption>
          ))}
        </IonSelect>
      </IonItem>

      <IonItem className="form-item">
        <IonLabel position="stacked">Descripción (opcional)</IonLabel>
        <IonTextarea
          placeholder="Ej: Pago de factura eléctrica"
          value={description}
          onIonChange={(e) => setDescription(e.detail.value || '')}
          rows={2}
        />
      </IonItem>

      <IonItem button className="form-item date-item" onClick={() => setShowDatePicker(true)}>
        <IonIcon icon={calendarOutline} slot="start" />
        <IonLabel>
          <p>Fecha</p>
          <h2>{formatDate(date)}</h2>
        </IonLabel>
      </IonItem>

      <IonModal isOpen={showDatePicker} onDidDismiss={() => setShowDatePicker(false)}>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Seleccionar Fecha</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setShowDatePicker(false)}>Cerrar</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <IonDatetime
            value={date}
            presentation="date"
            onIonChange={(e) => {
              setDate(e.detail.value as string);
              setShowDatePicker(false);
            }}
            locale="es-VE"
          />
        </IonContent>
      </IonModal>

      <div className="form-buttons">
        {onCancel && (
          <IonButton expand="block" fill="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </IonButton>
        )}
        <IonButton
          expand="block"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={type === 'income' ? 'income-button' : 'expense-button'}
        >
          {isSubmitting ? 'Guardando...' : initialData ? 'Actualizar' : 'Guardar'}
        </IonButton>
      </div>
    </div>
  );
};
