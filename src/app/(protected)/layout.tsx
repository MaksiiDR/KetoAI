import BottomNav from '@/components/layout/BottomNav/BottomNav';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main style={{ flex: 1, paddingBottom: 'calc(64px + env(safe-area-inset-bottom))' }}>
        {children}
      </main>
      <BottomNav />
    </>
  );
}
