
import { GoogleGenAI } from "@google/genai";

/**
 * Generates a historical documentary style image using the Gemini 2.5 Flash Image model.
 */
export const generateAIAsset = async (
  keyword: string, 
  aspectRatio: string = "16:9", 
  styleReferences: string[] = []
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'FAKE_API_KEY_FOR_DEVELOPMENT' });
  
  const parts: any[] = [];

  styleReferences.forEach((ref) => {
    const base64Data = ref.replace(/^data:image\/\w+;base64,/, "");
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: 'image/png'
      }
    });
  });

  const styleInstruction = styleReferences.length > 0 
    ? `Strictly maintain the visual style, color grading, film grain, and lighting found in the provided reference images. All new images must feel part of the same photographic series.`
    : `Apply a consistent historical documentary aesthetic with authentic textures and cinematic lighting.`;

  parts.push({ 
    text: `${styleInstruction} 
    Subject: ${keyword}. 
    Output a single high-resolution image.` 
  });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: parts
    },
    config: {
      imageConfig: { aspectRatio: aspectRatio as any }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

/**
 * Modifies an existing image based on a user prompt.
 */
export const editAIAsset = async (
  originalImage: string,
  modificationPrompt: string,
  aspectRatio: string = "16:9"
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'FAKE_API_KEY_FOR_DEVELOPMENT' });
  
  const base64Data = originalImage.replace(/^data:image\/\w+;base64,/, "");
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: 'image/png'
          }
        },
        {
          text: `Modify the attached image based on this request: ${modificationPrompt}. Maintain the documentary aesthetic and existing style.`
        }
      ]
    },
    config: {
      imageConfig: { aspectRatio: aspectRatio as any }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Modification failed");
};

/**
 * High-fidelity upscaling using Gemini 2.5 Flash Image.
 * Reconstructs the image with enhanced detail and texture.
 */
export const upscaleAsset = async (
  imageSource: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'FAKE_API_KEY_FOR_DEVELOPMENT' });
  const base64Data = imageSource.replace(/^data:image\/\w+;base64,/, "");

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: 'image/png'
          }
        },
        {
          text: "Act as a professional neural restoration engine. Reconstruct and upscale this image to maximum clarity. Sharpen historical textures, remove digital noise and pixelation, and enhance global details while strictly preserving the original composition and lighting. Output a high-fidelity master asset."
        }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Upscale failed");
};

/**
 * Sourcing real photos using Google Search Grounding.
 */
export const findRealPhotos = async (keyword: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'FAKE_API_KEY_FOR_DEVELOPMENT' });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Find high-resolution, public domain or Wikimedia Commons images related to: ${keyword}. Provide a brief description of the history and relevance, and suggest where the user can find the original high-res archive file.`,
    config: {
      tools: [{googleSearch: {}}],
    },
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
