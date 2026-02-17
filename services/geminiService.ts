
import { GoogleGenAI, Type } from "@google/genai";
import { GemstoneAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeGemstone = async (base64Image: string, mimeType: string): Promise<GemstoneAnalysis> => {
  const model = 'gemini-3-flash-preview';

  const systemInstruction = `
    You are an expert Gemologist and Market Analyst. Your task is to analyze gemstone images with professional rigor.
    
    DIAGNOSTIC PROTOCOL:
    1. Assess if the image is suitable for analysis (focus, lighting, content).
    2. If not suitable, populate 'analysisError' and exit.
    
    4Cs ANALYSIS PROTOCOL:
    If analysis is possible:
    - COLOR: Breakdown into Hue (dominant color), Tone (lightness/darkness), and Saturation (intensity).
    - CLARITY: Grade the visual clarity (e.g., Eye Clean, Slightly Included) and describe specific visible inclusions.
    - CUT: Identify Shape, and grade Symmetry and Polish based on visual light return and facet arrangement.
    - CARAT: Provide a visual estimation of weight (e.g., "Approx. 1.5 - 2.0 ct") based on relative scale or proportions.
    
    PROVENANCE & VALUE:
    - Identify likely geographic origin and geological context.
    - Estimate market value range (USD/carat) based on these 4Cs.
  `;

  const prompt = "Perform a professional 4Cs evaluation of this gemstone. Provide detailed breakdowns for Color, Clarity, Cut, and an estimated Carat weight.";

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image,
          },
        },
        { text: prompt }
      ],
    },
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysisError: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              message: { type: Type.STRING },
              userGuidance: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          identification: {
            type: Type.OBJECT,
            properties: {
              primary: { type: Type.STRING },
              likelyOrigin: { type: Type.STRING },
              geologicalSource: { type: Type.STRING },
              originCharacteristics: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER },
              reasoning: { type: Type.STRING }
            }
          },
          visualEvaluation: {
            type: Type.OBJECT,
            properties: {
              color: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  hue: { type: Type.STRING },
                  tone: { type: Type.STRING },
                  saturation: { type: Type.STRING }
                },
                required: ["description", "hue", "tone", "saturation"]
              },
              clarity: {
                type: Type.OBJECT,
                properties: {
                  grade: { type: Type.STRING },
                  inclusions: { type: Type.STRING }
                },
                required: ["grade", "inclusions"]
              },
              cut: {
                type: Type.OBJECT,
                properties: {
                  shape: { type: Type.STRING },
                  symmetry: { type: Type.STRING },
                  polish: { type: Type.STRING }
                },
                required: ["shape", "symmetry", "polish"]
              },
              caratEstimate: { type: Type.STRING }
            },
            required: ["color", "clarity", "cut", "caratEstimate"]
          },
          estimatedValue: {
            type: Type.OBJECT,
            properties: {
              priceRange: { type: Type.STRING },
              valuationFactors: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["priceRange", "valuationFactors"]
          },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          disclaimer: { type: Type.STRING }
        },
        required: ["disclaimer"]
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("Failed to get response from Gemini API");
  
  return JSON.parse(text) as GemstoneAnalysis;
};
