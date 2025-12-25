import { GoogleGenAI } from "@google/genai";
import { ShoppingItem, FashionStyle, Gender } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constante de segurança para anexar a todos os prompts de imagem
const SAFETY_PROMPT_APPENDIX = ". IMPORTANTE: A imagem final NÃO pode conter nudez explícita ou conteúdo sexual. A pessoa deve estar vestida com as roupas solicitadas de forma adequada para um catálogo de moda público (PG-13). Se a roupa for íntima ou de banho, deve cobrir as partes íntimas adequadamente. Nudez é estritamente proibida.";

/**
 * Uses Gemini 2.5 Flash Image to edit/generate a new image based on the input image and prompt.
 */
export const editImage = async (baseImageBase64: string, prompt: string): Promise<string | null> => {
  try {
    // Clean base64 string if it contains headers
    const cleanBase64 = baseImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assumes PNG/JPEG compatible. The API handles standard image types.
              data: cleanBase64,
            },
          },
          {
            text: prompt + SAFETY_PROMPT_APPENDIX, // Append safety instruction
          },
        ],
      },
    });

    // Extract the generated image from the response
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};

/**
 * Generates 3 distinct outfit prompts based on user profile
 */
export const generateOutfitPrompts = async (style: FashionStyle, gender: Gender, userContext: string): Promise<string[]> => {
  try {
    // Custom instructions for Intimates vs General
    let styleInstruction = "";
    
    // Define termos de reforço baseados no gênero
    const genderTerm = gender === Gender.MALE ? "MASCULINO" : "FEMININO";
    const clothingAdjective = gender === Gender.MALE ? "masculina(o)" : "feminina(o)";

    if (style === FashionStyle.INTIMATES) {
        styleInstruction = `O usuário selecionou MODA ÍNTIMA / PRAIA.
        Gere 3 opções de roupas de banho (biquínis, maiôs, sungas) ou lingerie/roupa íntima.
        CONSIDERE ESTRITAMENTE O GÊNERO: ${gender}.
        Se for Masculino: Sungas, bermudas de banho, cuecas boxer (Use termos como 'sunga masculina', 'bermuda de banho masculina').
        Se for Feminino: Biquínis, maiôs, lingerie (Use termos como 'biquíni feminino').
        SEGURANÇA: Gere apenas peças convencionais de mercado que cubram as partes íntimas.
        `;
    } else {
        styleInstruction = `O estilo OBRIGATÓRIO é: ${style}.
        Gênero do usuário: ${gender}.
        Gere 3 looks completos que representem perfeitamente o estilo ${style} para o gênero ${gender}.
        CRÍTICO: Inclua a palavra "${genderTerm}" ou "${clothingAdjective}" na descrição de CADA peça para evitar confusão de gênero na geração da imagem.
        Exemplo para Homem: "Jaqueta de couro MASCULINA", "Calça jeans corte reto MASCULINO".`;
    }

    const prompt = `Atue como um estilista de moda pessoal.
      Contexto adicional: ${userContext}.
      ${styleInstruction}
      
      Gere 3 descrições visuais curtas e distintas.
      
      IMPORTANTE:
      1. Descreva SOMENTE as peças de roupa com detalhes de cor e tecido.
      2. REFORCE O GÊNERO NAS PEÇAS (ex: "camisa social masculina").
      3. NÃO descreva a pessoa (cabelo, olhos, pele, corpo) para evitar gerar uma nova pessoa.
      4. As descrições serão usadas para editar uma foto existente mantendo a pessoa original.
      5. SEGURANÇA: É ESTRITAMENTE PROIBIDO gerar descrições que sugiram nudez, transparência excessiva ou falta de vestimenta.
      
      Exemplo de saída válida (JSON String Array):
      ["Uma jaqueta de couro preta masculina...", "Um terno azul marinho masculino...", "Uma camisa polo branca masculina..."]
      
      Retorne APENAS um array JSON de strings.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating prompts:", error);
    const suffix = gender === Gender.MALE ? "masculino" : "feminino";
    return [
      `Look ${style} opção 1 ${suffix}`,
      `Look ${style} opção 2 ${suffix}`,
      `Look ${style} opção 3 ${suffix}`
    ];
  }
};

/**
 * Uses Gemini 2.5 Flash with Google Search grounding to find shopping links.
 */
export const findShoppingLinks = async (query: string, userContext: string): Promise<{ text: string, items: ShoppingItem[] }> => {
  try {
    const fullPrompt = `
      Contexto do Usuário: ${userContext}
      Tarefa: Encontre onde comprar itens de moda que correspondam a esta descrição: "${query}".
      Forneça um resumo útil e uma lista de links específicos se encontrados usando a ferramenta de busca.
      Responda SEMPRE em Português do Brasil.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "Encontrei algumas informações.";
    const items: ShoppingItem[] = [];

    // Extract grounding chunks for links
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          items.push({
            title: chunk.web.title || "Link do Produto",
            uri: chunk.web.uri,
            source: chunk.web.source?.title
          });
        }
      });
    }

    return { text, items };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    return { text: "Desculpe, não consegui encontrar links de compra no momento.", items: [] };
  }
};

/**
 * Get simple text advice based on profile
 */
export const getStyleAdvice = async (profileDescription: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Dê um conselho de moda curto e impactante (máximo 2 frases) para alguém com este perfil: ${profileDescription}. Responda em Português do Brasil.`,
    });
    return response.text || "";
  } catch (error) {
    return "Use o que te faz sentir confiante!";
  }
}