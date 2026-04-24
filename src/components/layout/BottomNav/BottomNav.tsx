'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PlusCircle, User } from 'lucide-react';
import styles from './BottomNav.module.css';

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.navContainer}>
      <Link href="/" className={`${styles.navItem} ${pathname === '/' ? styles.active : ''}`}>
        <Home size={24} className={styles.icon} />
        <span>Inicio</span>
      </Link>
      <Link href="/meals/new" className={`${styles.navItem} ${pathname === '/meals/new' ? styles.active : ''}`}>
        <PlusCircle size={24} className={styles.icon} />
        <span>Registrar</span>
      </Link>
      <Link href="/history" className={`${styles.navItem} ${pathname === '/history' ? styles.active : ''}`}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.icon}><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
        <span>Historial</span>
      </Link>
      <Link href="/profile" className={`${styles.navItem} ${pathname === '/profile' ? styles.active : ''}`}>
        <User size={24} className={styles.icon} />
        <span>Perfil</span>
      </Link>
    </nav>
  );
}
