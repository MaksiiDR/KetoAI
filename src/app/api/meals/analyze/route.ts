import { NextResponse } from 'next/server';
import { ai, MealAnalysisSchemaInfo } from '@/lib/gemini/client';
import { MealAnalysisSchema } from '@/lib/validations/meal';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Comida inválida' }, { status: 400 });
    }

    const aiPrompt = `Eres un experto en nutrición (KetoAI).
El usuario comió lo siguiente: "${prompt}".
Analiza los ingredientes. Divide la comida en ítems separados, y estima el tamaño de la porción real referida.
Calcula los macronutrientes aproximados para cada ítem y los totales sumados.
Devuelve los resultados usando la estructura JSON solicitada.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: aiPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: MealAnalysisSchemaInfo,
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      return NextResponse.json({ error: 'AI Error: No se recibió respuesta' }, { status: 503 });
    }

    // Try parsing the json to validate using zod.
    let jsonOutput = null;
    try {
      jsonOutput = JSON.parse(textOutput);
    } catch (e) {
      return NextResponse.json({ error: 'AI Error: JSON malformado' }, { status: 503 });
    }

    const validation = MealAnalysisSchema.safeParse(jsonOutput);

    if (!validation.success) {
      console.error("Zod Validation Error:", validation.error);
      return NextResponse.json({ error: 'AI Error: No cumple el formato esperado' }, { status: 503 });
    }

    return NextResponse.json({ data: validation.data });
  } catch (error) {
    console.error('Error analyzing meal:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
