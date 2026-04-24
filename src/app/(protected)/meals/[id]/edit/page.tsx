import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import EditMealForm from './EditMealForm';

export default async function EditMealPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const mealId = params.id;

  const { data: meal } = await supabase
    .from('meals')
    .select('*, macro_estimations(*)')
    .eq('id', mealId)
    .single();

  if (!meal) {
    notFound();
  }

  const macrosArray = meal.macro_estimations;
  const macros = (Array.isArray(macrosArray) ? macrosArray[0] : macrosArray) || {};

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px' }}>Editar Comida</h1>
      <EditMealForm meal={meal} macros={macros} mealId={mealId} />
    </div>
  );
}
