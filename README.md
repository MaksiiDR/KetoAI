# KetoAI MVP

Generador y estimador de macronutrientes basado en IA (Gemini 1.5 Flash), desarrollado con Next.js 15, Vanilla CSS Modules (diseño iOS Dark Mode) y Supabase Auth/PostgreSQL.

## Requisitos Previos
- Node.js (v20 o superior recomendado).
- Cuenta en Supabase con proyecto iniciado.
- Clave de API de Gemini.

## Configuración Local
1. Clona el repositorio e instala dependencias:
   ```bash
   npm install
   ```
2. Asegúrate de tener tu `.env.local` configurado en la raíz con las variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
   GEMINI_API_KEY=tu_gemini_key
   ```
3. Ejecuta el entorno de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre `http://localhost:3000` en tu navegador.

## Despliegue en Vercel
Para desplegar usando [Vercel CLI](https://vercel.com/cli):

1. Instala el Vercel CLI si no lo tienes:
   ```bash
   npm install -g vercel
   ```
2. Conecta tu proyecto (te pedirá credenciales de Vercel e inicializará el link interactivamente):
   ```bash
   vercel link
   ```
3. Importa tus variables de entorno para Vercel:
   ```bash
   vercel env add NEXT_PUBLIC_SUPABASE_URL
   vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
   vercel env add GEMINI_API_KEY
   ```
4. Despliega a Producción:
   ```bash
   vercel deploy --prod
   ```

## Especificaciones de Arquitectura
- **Rutas seguras** implementadas por Middleware en Next.js App Router validando la sesión de `@supabase/ssr`.
- **Integración con IA**: Todo el diálogo con Gemini y la inyección de prompt ocurre **exclusivamente Server-Side** (Next.js API route `POST /api/meals/analyze`).
- **PWA Standalone**: Incluye manifest y SW genérico. Se recomineda instalar en iPhone usando *Agregar a la pantalla de Inicio*.
