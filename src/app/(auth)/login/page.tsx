'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import styles from './Login.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        throw signInError;
      }
      
      router.push('/');
      router.refresh();
      
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleJaviLogin = async () => {
    setLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: 'admin@admin.cl',
        password: 'admin',
      });

      if (signInError) throw signInError;
      
      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback`,
        },
      });

      if (signUpError) throw signUpError;
      alert('Revisa tu correo para confirmar, o si no hemos configurado SMTP intenta iniciar sesión directamente.');
    } catch (err: any) {
      setError(err.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>KetoAI</h1>
      <p className={styles.subtitle}>Tu asistente nutricional personal</p>

      <form className={styles.form} onSubmit={handleLogin}>
        <button 
          type="button" 
          onClick={handleJaviLogin} 
          className={styles.button} 
          style={{ background: 'linear-gradient(135deg, #e879f9, #c026d3)', marginBottom: '16px', color: 'white', border: 'none', fontWeight: 600 }}
          disabled={loading}
        >
          ✨ Iniciar Sesión con Perfil Javi
        </button>

        <div style={{ textAlign: 'center', marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '14px'}}>o ingresar manualmente:</div>

        {error && <div className={styles.error}>{error}</div>}
        
        <input
          type="email"
          placeholder="Correo electrónico"
          className={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <input
          type="password"
          placeholder="Contraseña"
          className={styles.input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <button type="submit" className={styles.button} disabled={loading}>
          {loading ? 'Cargando...' : 'Iniciar Sesión'}
        </button>

        <button 
          type="button" 
          onClick={handleSignUp} 
          className={styles.button} 
          style={{ backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
          disabled={loading}
        >
          Crear cuenta
        </button>
      </form>
    </div>
  );
}
