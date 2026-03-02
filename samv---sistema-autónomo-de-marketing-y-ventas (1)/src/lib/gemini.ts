import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenAI({ apiKey });

export const agents = {
  investigador: async (nicho: string) => {
    const model = "gemini-3-flash-preview";
    const prompt = `Actúa como un Investigador de Mercado Senior experto en "Bleeding Neck Problems" (problemas de urgencia extrema). 
    Analiza el nicho: "${nicho}".
    Identifica:
    1. Psicografía del avatar: Miedos profundos, deseos urgentes y frustraciones por métodos fallidos.
    2. 3 Dolores de Alta Urgencia: Problemas que el usuario necesita resolver HOY mismo (por eso comentan en Reddit o buscan en YouTube).
    3. Métodos Comunes Fallidos (Método A y B): Qué es lo que todo el mundo les dice que hagan pero que no les está funcionando o les resulta tedioso.
    4. El "Vehículo Diferente": Una oportunidad nueva o ángulo único que resuelva el problema sin los inconvenientes de los métodos comunes.
    Responde en formato JSON.`;

    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            avatar: { type: Type.STRING },
            dolores: { type: Type.ARRAY, items: { type: Type.STRING } },
            metodos_fallidos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lo que ya intentaron y no funcionó" },
            vehiculo_nuevo: { type: Type.STRING, description: "La nueva oportunidad o ángulo único" },
            oportunidades: { type: Type.STRING },
            informe_md: { type: Type.STRING, description: "Un informe detallado en markdown" }
          },
          required: ["avatar", "dolores", "metodos_fallidos", "vehiculo_nuevo", "oportunidades", "informe_md"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  },

  creador: async (investigacion: any) => {
    const model = "gemini-3-flash-preview";
    const prompt = `Actúa como un Arquitecto de Funnels y Copywriter Senior experto en "High Utility Tools".
    Basado en esta investigación: ${JSON.stringify(investigacion)}
    NO generes cursos largos. Genera una "Herramienta de Alta Utilidad" o "Método de Implementación Inmediata" que el usuario perciba como una solución que puede usar YA.
    Usa una estrategia de copy híbrida PAS + AIDA enfocada en el "Nuevo Vehículo":
    1. Lead Magnet: Una herramienta, checklist o recurso de uso inmediato.
    2. Opt-in Page Copy: Usa PAS. Conecta con el dolor urgente y presenta la herramienta como la solución que evita el "Método A y B" fallido.
    3. Producto Principal: Una herramienta/método de alta utilidad (Ej: "El Sistema X para lograr Y sin hacer Z").
    4. Sales Page (VSL): Guion híbrido PAS+AIDA. Debe enfocar el "Cambio de Creencia": No te falta X, lo que pasa es que el método tradicional no funciona por [RAZÓN], y este Nuevo Vehículo es la solución.
    5. Upsell (OTO): Una extensión de la herramienta para acelerar resultados.
    6. Downsell: Versión simplificada.
    7. Secuencia de 3 emails de seguimiento de alta urgencia.
    Responde en formato JSON.`;

    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titulo: { type: Type.STRING },
            lead_magnet: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                descripcion: { type: Type.STRING },
                copy_pas: { 
                  type: Type.OBJECT,
                  properties: {
                    problema: { type: Type.STRING },
                    agitacion: { type: Type.STRING },
                    solucion: { type: Type.STRING }
                  },
                  required: ["problema", "agitacion", "solucion"]
                }
              },
              required: ["titulo", "descripcion", "copy_pas"]
            },
            vsl_guion: { type: Type.STRING, description: "Guion híbrido PAS + AIDA" },
            upsell: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                oferta: { type: Type.STRING }
              },
              required: ["titulo", "oferta"]
            },
            downsell: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                oferta: { type: Type.STRING }
              },
              required: ["titulo", "oferta"]
            },
            emails: { type: Type.ARRAY, items: { type: Type.STRING } },
            contenido_producto: { type: Type.STRING, description: "Esquema del contenido del ebook/curso" }
          },
          required: ["titulo", "lead_magnet", "vsl_guion", "upsell", "downsell", "emails", "contenido_producto"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  },

  anunciante: async (producto: any, investigacion: any) => {
    const model = "gemini-3-flash-preview";
    const prompt = `Actúa como un Media Buyer y Creativo Publicitario Senior experto en las estrategias de Russell Brunson.
    Basado en este producto: ${JSON.stringify(producto)}
    Y esta investigación: ${JSON.stringify(investigacion)}
    Genera una estrategia de anuncios para redes sociales incorporando:
    1. El "Big Domino" (The One Thing): Identifica la creencia central que, si el cliente la acepta, todas sus otras objeciones se vuelven irrelevantes.
    2. Mezcla de PAS (Problema, Agitación, Solución) y AIDA (Atención, Interés, Deseo, Acción):
       - Variación 1: Enfoque PAS (Problema/Dolor).
       - Variación 2: Enfoque AIDA (Beneficio/Deseo).
       - Variación 3: Híbrido PAS+AIDA + Big Domino (Storytelling enfocado en derribar la creencia limitante).
    3. TikTok Ad: Guion de 15-30 segundos enfocado en tendencia, usando un hook de Atención (AIDA) y agitando el problema (PAS).
    4. Image Prompt: Un prompt detallado para generar una imagen publicitaria de alta conversión.
    5. Video Prompt: Un prompt detallado para generar un video corto (Veo) que muestre el beneficio del producto.
    Responde en formato JSON.`;

    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            big_domino: { 
              type: Type.STRING, 
              description: "La creencia única que derriba todas las objeciones (The One Thing)" 
            },
            fb_ads: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  tipo: { type: Type.STRING, description: "PAS, AIDA o Híbrido" },
                  copy: { type: Type.STRING }
                },
                required: ["tipo", "copy"]
              }
            },
            tiktok_script: { type: Type.STRING },
            image_prompt: { type: Type.STRING },
            video_prompt: { type: Type.STRING }
          },
          required: ["big_domino", "fb_ads", "tiktok_script", "image_prompt", "video_prompt"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  },

  cazadorTendencias: async () => {
    const model = "gemini-3-flash-preview";
    const prompt = `Actúa como un Analista de Tendencias Digitales enfocado en "Urgent Pain Points". 
    Busca en Reddit, Google Trends y YouTube problemas que la gente esté pidiendo resolver con URGENCIA (Bleeding Neck Problems).
    Identifica 5 nichos donde la gente esté frustrada con los métodos actuales y busque una "Herramienta" o "Nuevo Vehículo" para obtener resultados rápidos.
    Para cada uno indica:
    1. Nombre del Nicho.
    2. El Dolor Urgente (Por qué les urge resolverlo AHORA).
    3. El "Vehículo Tradicional" que les está fallando.
    4. Idea de "Herramienta de Alta Utilidad" (NO cursos largos).
    Responde en formato JSON.`;

    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tendencias: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nicho: { type: Type.STRING },
                  dolor_urgente: { type: Type.STRING },
                  vehiculo_fallido: { type: Type.STRING },
                  herramienta_sugerida: { type: Type.STRING },
                  justificacion: { type: Type.STRING },
                  dificultad: { type: Type.NUMBER }
                },
                required: ["nicho", "dolor_urgente", "vehiculo_fallido", "herramienta_sugerida", "justificacion", "dificultad"]
              }
            }
          },
          required: ["tendencias"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  }
};
