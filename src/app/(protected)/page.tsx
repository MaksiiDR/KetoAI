import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import MealCard from '@/components/meals/MealCard';
import styles from './Dashboard.module.css';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch meals from the last 24 hours to avoid UTC timezone cutoff issues
  const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Fetch today's meals
  const { data: todayMeals } = await supabase
    .from('meals')
    .select('*, macro_estimations(*)')
    .gte('created_at', last24Hours.toISOString())
    .order('created_at', { ascending: false });

  // Calculate daily totals
  let dailyCals = 0;
  let dailyP = 0;
  let dailyC = 0;
  let dailyF = 0;

  if (todayMeals) {
    todayMeals.forEach(meal => {
      const macrosArray = meal.macro_estimations;
      const macros = (Array.isArray(macrosArray) ? macrosArray[0] : macrosArray) || {};
      dailyCals += Number(macros.total_calories || 0);
      dailyP += Number(macros.total_protein_g || 0);
      dailyC += Number(macros.total_carbs_g || 0);
      dailyF += Number(macros.total_fat_g || 0);
    });
  }

  // Fallback for user name or email
  const displayName = user?.email?.split('@')[0] || 'Usuario';

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.greeting}>KetoAI</h1>
        <p className={styles.subtitle}>Resumen de hoy</p>
      </header>

      {/* Daily Summary */}
      <section className={styles.summarySection}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryMain}>
            <span className={styles.summaryLabel}>Total Consumido</span>
            <span className={styles.summaryValue}>{dailyCals.toFixed(0)} kcal</span>
          </div>
          <div className={styles.summaryMacros}>
            <div className={styles.summaryMacroItem}>
              <span className={styles.summaryMacroVal}>{dailyP.toFixed(1)}g</span>
              <span className={styles.summaryMacroLabel}>Proteína</span>
            </div>
            <div className={styles.summaryMacroItem}>
              <span className={styles.summaryMacroVal}>{dailyC.toFixed(1)}g</span>
              <span className={styles.summaryMacroLabel}>Carbos</span>
            </div>
            <div className={styles.summaryMacroItem}>
              <span className={styles.summaryMacroVal}>{dailyF.toFixed(1)}g</span>
              <span className={styles.summaryMacroLabel}>Grasas</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Action */}
      <section className={styles.actionSection}>
        <Link href="/meals/new" className={styles.ctaButton}>
          <PlusCircle size={28} />
          <div className={styles.ctaText}>
            <span className={styles.ctaTitle}>Registrar Comida</span>
            <span className={styles.ctaSub}>Usa IA para estimar tus macros</span>
          </div>
        </Link>
      </section>

      {/* Recent Meals */}
      <section className={styles.recentSection}>
        <h2 className={styles.sectionTitle}>Tus comidas de hoy</h2>
        <div className={styles.mealList}>
          {todayMeals && todayMeals.length > 0 ? (
            todayMeals.map((meal: any) => {
              const macrosArray = meal.macro_estimations;
              const macros = (Array.isArray(macrosArray) ? macrosArray[0] : macrosArray) || {};
              return (
                <MealCard key={meal.id} meal={meal} macros={macros} />
              );
            })
          ) : (
            <div className={styles.emptyState}>
              No has registrado comidas hoy.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
