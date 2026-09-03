export async function generateQuantumInsight(
  p: number, 
  c: number, 
  s: number, 
  intention: string, 
  decision: string
): Promise<string> {
  const coherence = Math.round(((p + c + s) / 30) * 100);
  
  try {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p, c, s, intention, decision, coherence }),
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    return data.text || 'O Campo Quântico reconhece sua intenção. Mantenha o alinhamento P+C+S elevado hoje.';
  } catch (error) {
    console.error('Erro ao gerar insight do Gemini:', error);
    return 'Sua frequência foi registrada no Campo. Sustente o estado emocional da Persona B!';
  }
}
