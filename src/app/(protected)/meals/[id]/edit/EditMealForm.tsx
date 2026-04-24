'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { updateMeal } from '@/app/actions/meals';

export default function EditMealForm({ meal, macros, mealId }: { meal: any, macros: any, mealId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [mealText, setMealText] = useState(meal.meal_text || meal.description || '');
  const [calories, setCalories] = useState(macros.total_calories || 0);
  const [protein, setProtein] = useState(macros.total_protein_g || 0);
  const [carbs, setCarbs] = useState(macros.total_carbs_g || 0);
  const [fat, setFat] = useState(macros.total_fat_g || 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await updateMeal(mealId, 
      { mealText },
      { calories, protein_g: protein, carbs_g: carbs, fat_g: fat }
    );

    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push('/');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    background: 'var(--bg-color)',
    color: 'var(--text-primary)',
    marginBottom: '16px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: 500,
    color: 'var(--text-secondary)'
  };

  const buttonStyle = {
    width: '100%',
    padding: '16px',
    background: 'linear-gradient(135deg, var(--accent-primary), #005bb5)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '16px',
    display: 'flex',
    justifyContent: 'center'
  };

  return (
    <form onSubmit={handleSave}>
      {error && <div style={{ color: '#ef4444', marginBottom: '16px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>{error}</div>}

      <label style={labelStyle}>Descripción de la comida</label>
      <input 
        style={inputStyle}
        type="text" 
        value={mealText} 
        onChange={e => setMealText(e.target.value)} 
      />

      <label style={labelStyle}>Total Calorías (kcal)</label>
      <input 
        style={inputStyle}
        type="number" 
        step="0.01"
        value={calories} 
        onChange={e => setCalories(Number(e.target.value))} 
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <div>
          <label style={labelStyle}>Proteína (g)</label>
          <input 
            style={inputStyle}
            type="number" 
            step="0.01"
            value={protein} 
            onChange={e => setProtein(Number(e.target.value))} 
          />
        </div>
        <div>
          <label style={labelStyle}>Carbos (g)</label>
          <input 
            style={inputStyle}
            type="number" 
            step="0.01"
            value={carbs} 
            onChange={e => setCarbs(Number(e.target.value))} 
          />
        </div>
        <div>
          <label style={labelStyle}>Grasas (g)</label>
          <input 
            style={inputStyle}
            type="number" 
            step="0.01"
            value={fat} 
            onChange={e => setFat(Number(e.target.value))} 
          />
        </div>
      </div>

      <button style={buttonStyle} type="submit" disabled={loading}>
        {loading ? <Loader2 className="spinner" /> : 'Guardar Cambios'}
      </button>
      
      <button 
        type="button" 
        style={{ ...buttonStyle, background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', marginTop: '8px' }}
        onClick={() => router.back()}
      >
        Cancelar
      </button>
    </form>
  );
}
