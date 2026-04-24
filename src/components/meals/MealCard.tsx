'use client';

import { useState } from 'react';
import { Pencil, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { deleteMeal } from '@/app/actions/meals';
import styles from './MealCard.module.css';

interface MealCardProps {
  meal: {
    id: string;
    meal_text?: string;
    description?: string;
    created_at?: string;
  };
  macros: {
    total_calories?: number;
    total_protein_g?: number;
    total_carbs_g?: number;
    total_fat_g?: number;
  };
}

export default function MealCard({ meal, macros }: MealCardProps) {
  const [showModal, setShowModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    const res = await deleteMeal(meal.id);
    if (!res?.error) {
      setShowModal(false);
    } else {
      alert(res.error);
    }
    setIsDeleting(false);
  };

  return (
    <>
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.name}>{meal.meal_text || meal.description || 'Comida'}</span>
          <span className={styles.cals}>{macros.total_calories || 0} kcal</span>
        </div>
        <div className={styles.macros}>
          <span className={styles.macroItem}>{macros.total_protein_g || 0}g P</span>
          <span className={styles.macroItem}>{macros.total_carbs_g || 0}g C</span>
          <span className={styles.macroItem}>{macros.total_fat_g || 0}g G</span>
        </div>
        
        <div className={styles.actions}>
          <Link href={`/meals/${meal.id}/edit`} className={styles.actionBtn}>
            <Pencil size={18} />
          </Link>
          <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setShowModal(true)}>
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Eliminar comida</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              ¿Estás seguro de que deseas eliminar "{meal.meal_text || meal.description || 'esta comida'}"? Esta acción no se puede deshacer.
            </p>
            <div className={styles.modalButtons}>
              <button 
                className={styles.cancelBtn} 
                onClick={() => setShowModal(false)}
                disabled={isDeleting}
              >
                Cancelar
              </button>
              <button 
                className={styles.confirmBtn} 
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? <Loader2 size={18} className="spinner" /> : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
