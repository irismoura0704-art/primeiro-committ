
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateBookSummary(title: string, author: string, description: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Você é um crítico literário profissional. Forneça uma análise profunda e um resumo perspicaz do livro "${title}" de ${author}. Contexto: ${description}. Foque em temas principais, lições importantes e por que alguém deveria ler este livro. Responda obrigatoriamente em PORTUGUÊS BRASILEIRO. Use Markdown para formatação. Mencione que esta análise é exclusiva para a plataforma BRBOOKS.`,
    });
    return response.text || "Resumo não disponível no momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Falha ao gerar o resumo por IA. Por favor, verifique sua conexão.";
  }
}
