'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deleteMeal(mealId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'No autorizado' };
  }

  const { error } = await supabase
    .from('meals')
    .delete()
    .match({ id: mealId, user_id: user.id });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/history');
  return { success: true };
}

export async function updateMeal(
  mealId: string, 
  mealData: { mealText?: string },
  macroData: {
    calories?: number;
    protein_g?: number;
    carbs_g?: number;
    fat_g?: number;
  }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'No autorizado' };
  }

  if (mealData.mealText !== undefined) {
    const { error: mealError } = await supabase
      .from('meals')
      .update({
        meal_text: mealData.mealText
      })
      .match({ id: mealId, user_id: user.id });
      
    if (mealError) return { error: mealError.message };
  }

  if (Object.keys(macroData).length > 0) {
    const updatePayload: any = {};
    if (macroData.calories !== undefined) updatePayload.total_calories = macroData.calories;
    if (macroData.protein_g !== undefined) updatePayload.total_protein_g = macroData.protein_g;
    if (macroData.carbs_g !== undefined) updatePayload.total_carbs_g = macroData.carbs_g;
    if (macroData.fat_g !== undefined) updatePayload.total_fat_g = macroData.fat_g;

    const { error: macroError } = await supabase
      .from('macro_estimations')
      .update(updatePayload)
      .match({ meal_id: mealId, user_id: user.id });

    if (macroError) return { error: macroError.message };
  }

  revalidatePath('/');
  revalidatePath('/history');
  return { success: true };
}
