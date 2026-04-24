'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Save, Loader2, Pencil, Trash2, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { MealAnalysis, MealItem } from '@/lib/validations/meal';
import styles from './NewMeal.module.css';

export default function NewMealPage() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null);
  const router = useRouter();
  const supabase = createClient();

  // State for inline editing items
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editItemDetails, setEditItemDetails] = useState<MealItem | null>(null);

  const handleAnalyze = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch('/api/meals/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error al analizar comida');

      setAnalysis(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const recalculateTotals = (newItems: MealItem[]) => {
    const totals = newItems.reduce((acc, curr) => ({
      calories: acc.calories + Number(curr.calories || 0),
      protein: acc.protein + Number(curr.protein || 0),
      carbs: acc.carbs + Number(curr.carbs || 0),
      fat: acc.fat + Number(curr.fat || 0),
      fiber: acc.fiber + Number(curr.fiber || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });

    setAnalysis(prev => prev ? {
      ...prev,
      items: newItems,
      totals,
    } : null);
  };

  const handleDeleteItem = (idx: number) => {
    if (!analysis) return;
    const newItems = analysis.items.filter((_, i) => i !== idx);
    recalculateTotals(newItems);
  };

  const startEditItem = (idx: number, item: MealItem) => {
    setEditingIdx(idx);
    setEditItemDetails({ ...item });
  };

  const saveEditItem = () => {
    if (!analysis || editingIdx === null || !editItemDetails) return;
    const newItems = [...analysis.items];
    newItems[editingIdx] = editItemDetails;
    recalculateTotals(newItems);
    setEditingIdx(null);
    setEditItemDetails(null);
  };

  const handleSave = async () => {
    if (!analysis || analysis.items.length === 0) return;
    setSaving(true);
    setError(null);

    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error('No autorizado');

      // 1. Insert meal
      const { data: meal, error: mealErr } = await supabase
        .from("meals")
        .insert({
          user_id: userId,
          meal_text: prompt,
          meal_type: "other",
        })
        .select()
        .single();

      if (mealErr) throw mealErr;

      // 2. Insert items
      const itemsToInsert = analysis.items.map((item: MealItem) => ({
        meal_id: meal.id,
        user_id: userId,
        food_name: item.name,
        estimated_portion: item.portion,
        calories: item.calories,
        protein_g: item.protein,
        carbs_g: item.carbs,
        fat_g: item.fat,
        fiber_g: item.fiber
      }));

      const { error: itemsErr } = await supabase.from('meal_items').insert(itemsToInsert);
      if (itemsErr) throw itemsErr;

      // 3. Insert totals
      const { error: totalsErr } = await supabase.from('macro_estimations').insert({
        meal_id: meal.id,
        user_id: userId,
        total_calories: analysis.totals.calories,
        total_protein_g: analysis.totals.protein,
        total_carbs_g: analysis.totals.carbs,
        total_fat_g: analysis.totals.fat,
        total_fiber_g: analysis.totals.fiber,
        confidence_score: analysis.confidence_score,
        disclaimer: analysis.disclaimer || null
      });

      if (totalsErr) throw totalsErr;

      // Optional: AI log 
      await supabase.from('ai_logs').insert({
        user_id: userId,
        meal_id: meal.id,
        prompt: prompt,
        raw_response: JSON.stringify(analysis)
      });

      router.push('/');
      router.refresh();

    } catch (err: any) {
      setError(err.message || 'Error al guardar la comida');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Registrar Comida</h1>

      <textarea
        className={styles.textArea}
        placeholder="Ej: Desayuné 2 huevos revueltos con un pan integral y café negro..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={loading || saving}
      />

      {error && <div className={styles.error}>{error}</div>}

      {!analysis && (
        <button
          className={styles.button}
          onClick={handleAnalyze}
          disabled={!prompt.trim() || loading}
        >
          {loading ? <Loader2 className="spinner" /> : <Sparkles size={20} />}
          {loading ? 'Analizando...' : 'Analizar con IA'}
        </button>
      )}

      {analysis && (
        <div>
          <h2 className={styles.resultsHeader}>Calculo Estimado</h2>
          <div className={styles.card}>
            {analysis.items.map((item, idx) => {
              if (editingIdx === idx && editItemDetails) {
                return (
                  <div key={idx} style={{ background: 'var(--bg-color)', padding: '12px', borderRadius: '8px', marginBottom: '12px', border: '1px solid var(--accent-primary)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', marginBottom: '12px' }}>
                      <input type="text" value={editItemDetails.name} onChange={e => setEditItemDetails({...editItemDetails, name: e.target.value})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', width: '100%' }} placeholder="Nombre" />
                      <input type="text" value={editItemDetails.portion} onChange={e => setEditItemDetails({...editItemDetails, portion: e.target.value})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', width: '100%' }} placeholder="Porción" />
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input type="number" value={editItemDetails.calories} onChange={e => setEditItemDetails({...editItemDetails, calories: Number(e.target.value)})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', width: '100%' }} placeholder="Kcal" />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                        <input type="number" value={editItemDetails.protein} onChange={e => setEditItemDetails({...editItemDetails, protein: Number(e.target.value)})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', width: '100%' }} placeholder="Prot" />
                        <input type="number" value={editItemDetails.carbs} onChange={e => setEditItemDetails({...editItemDetails, carbs: Number(e.target.value)})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', width: '100%' }} placeholder="Carb" />
                        <input type="number" value={editItemDetails.fat} onChange={e => setEditItemDetails({...editItemDetails, fat: Number(e.target.value)})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', width: '100%' }} placeholder="Gras" />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button onClick={saveEditItem} style={{ background: 'var(--accent-primary)', color: 'white', padding: '6px 12px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><Check size={16} /> Listo</button>
                    </div>
                  </div>
                );
              }

              return (
                <div key={idx} className={styles.itemRow} style={{ alignItems: 'center' }}>
                  <div style={{ flex: 1, paddingRight: '12px' }}>
                    <div className={styles.itemName}>{item.name}</div>
                    <div className={styles.itemPortion}>{item.portion}</div>
                  </div>
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', minWidth: '100px' }}>
                    <div style={{ fontWeight: 600 }}>{item.calories} kcal</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      P: {item.protein} | C: {item.carbs} | G: {item.fat}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '12px', borderLeft: '1px solid var(--border-color)' }}>
                    <button onClick={() => startEditItem(idx, item)} style={{ color: 'var(--text-secondary)' }}><Pencil size={16}/></button>
                    <button onClick={() => handleDeleteItem(idx)} style={{ color: '#ef4444' }}><Trash2 size={16}/></button>
                  </div>
                </div>
              );
            })}
            <div className={styles.totals} style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <span>Total Estimado</span>
              <span>{analysis.totals.calories.toFixed(0)} kcal</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '14px' }}>
              <span>P: {analysis.totals.protein.toFixed(1)}g</span>
              <span>C: {analysis.totals.carbs.toFixed(1)}g</span>
              <span>G: {analysis.totals.fat.toFixed(1)}g</span>
            </div>
          </div>

          <button className={styles.button} onClick={handleSave} disabled={saving || analysis.items.length === 0}>
            {saving ? <Loader2 className="spinner" /> : <Save size={20} />}
            {saving ? 'Guardando...' : 'Confirmar y Guardar'}
          </button>

          <button
            onClick={() => setAnalysis(null)}
            style={{ width: '100%', padding: '16px', background: 'none', color: 'var(--text-secondary)', marginTop: '8px', fontSize: '14px' }}
            disabled={saving}
          >
            Reescribir
          </button>

          <p className={styles.disclaimer}>{analysis.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
