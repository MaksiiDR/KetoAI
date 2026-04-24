import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import LogoutButton from './LogoutButton';
import styles from './Profile.module.css';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch some stats (total meals)
  const { count } = await supabase
    .from('meals')
    .select('id', { count: 'exact' });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          {user.email === 'admin@admin.cl' ? 'Javii novia de Maxii' : 'Perfil'}
        </h1>
        <p className={styles.email}>{user.email}</p>
      </header>

      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{count || 0}</div>
          <div className={styles.statLabel}>Comidas Registradas</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>--</div>
          <div className={styles.statLabel}>Racha Actual</div>
        </div>
      </section>

      <LogoutButton className={styles.button} />
    </div>
  );
}
