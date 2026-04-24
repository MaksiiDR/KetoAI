import { createClient } from '@/lib/supabase/server';
import MealCard from '@/components/meals/MealCard';
import styles from './History.module.css';

export default async function HistoryPage() {
  const supabase = await createClient();

  // Get date 30 days ago
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const { data: meals } = await supabase
    .from('meals')
    .select('*, macro_estimations(*)')
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: false });

  // 1. Process 30-day stats
  let totalCals = 0;
  let totalP = 0;
  let totalC = 0;
  let totalF = 0;
  
  // Track days that have records to calculate averages accurately
  const recordedDays = new Set<string>();

  if (meals) {
    meals.forEach(meal => {
      const macrosArray = meal.macro_estimations;
      const macros = (Array.isArray(macrosArray) ? macrosArray[0] : macrosArray) || {};
      
      totalCals += Number(macros.total_calories || 0);
      totalP += Number(macros.total_protein_g || 0);
      totalC += Number(macros.total_carbs_g || 0);
      totalF += Number(macros.total_fat_g || 0);

      const dayString = new Date(meal.created_at).toLocaleDateString('es-CL', { timeZone: 'America/Santiago' });
      recordedDays.add(dayString);
    });
  }

  const daysCount = recordedDays.size > 0 ? recordedDays.size : 1;
  const avgCals = totalCals / daysCount;
  const avgP = totalP / daysCount;
  const avgC = totalC / daysCount;
  const avgF = totalF / daysCount;

  // 2. Process 7-day history formatting
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const last7DaysMeals = meals ? meals.filter(m => new Date(m.created_at) >= sevenDaysAgo) : [];

  // Group by day for the 7 list
  const groupedMeals: Record<string, { totalCals: number, meals: any[] }> = {};
  
  last7DaysMeals.forEach(meal => {
    const rawDate = new Date(meal.created_at);
    // Use Santiago formatting e.g. "lunes, 15 abr"
    const dayLabel = rawDate.toLocaleDateString('es-CL', { timeZone: 'America/Santiago', weekday: 'long', day: 'numeric', month: 'short' });
    const capitalizedLabel = dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1);

    if (!groupedMeals[capitalizedLabel]) {
      groupedMeals[capitalizedLabel] = { totalCals: 0, meals: [] };
    }

    const macrosArray = meal.macro_estimations;
    const macros = (Array.isArray(macrosArray) ? macrosArray[0] : macrosArray) || {};
    groupedMeals[capitalizedLabel].totalCals += Number(macros.total_calories || 0);
    groupedMeals[capitalizedLabel].meals.push(meal);
  });

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Historial y Stats</h1>

      <section className={styles.statsSection}>
        <div className={styles.statsHeader}>
          <span>Resumen de 30 días</span>
        </div>
        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Promedio Diario</span>
            <span className={`${styles.statValue} ${styles.accent}`}>{avgCals.toFixed(0)} kcal</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Promedio Grasas</span>
            <span className={styles.statValue}>{avgF.toFixed(0)} g</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Promedio Proteína</span>
            <span className={styles.statValue}>{avgP.toFixed(0)} g</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Promedio Carbos</span>
            <span className={styles.statValue}>{avgC.toFixed(0)} g</span>
          </div>
        </div>
      </section>

      <section className={styles.historySection}>
        <h2 className={styles.historySectionTitle}>Últimos 7 días</h2>
        
        {Object.keys(groupedMeals).length > 0 ? (
          Object.entries(groupedMeals).map(([dayLabel, dayData]) => (
            <div key={dayLabel} className={styles.dayBlock}>
              <div className={styles.dayHeader}>
                <span className={styles.dayTitle}>{dayLabel}</span>
                <span className={styles.dayTotal}>{dayData.totalCals.toFixed(0)} kcal totales</span>
              </div>
              <div className={styles.mealList}>
                {dayData.meals.map(meal => {
                  const macrosArray = meal.macro_estimations;
                  const macros = (Array.isArray(macrosArray) ? macrosArray[0] : macrosArray) || {};
                  return <MealCard key={meal.id} meal={meal} macros={macros} />;
                })}
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>No se registraron comidas en los últimos 7 días.</div>
        )}
      </section>
    </div>
  );
}
