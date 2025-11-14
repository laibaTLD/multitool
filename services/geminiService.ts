
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd want to handle this more gracefully.
  // For this example, we'll throw an error if the key is missing.
  console.warn("GEMINI_API_KEY (or API_KEY) environment variable is not set. AI features will not work.");
}

// Temporary debug: verify API key injection at runtime
try {
  if (typeof API_KEY === "string") {
    console.log("Gemini API key detected:", true, "len:", API_KEY.length, "prefix:", API_KEY.slice(0, 6));
  } else {
    console.log("Gemini API key detected:", false);
  }
} catch {}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const summarizeText = async (text: string): Promise<string> => {
  if (!API_KEY) return "API Key not configured.";
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Summarize the following text into a concise overview.
        
        Text: "${text}"
        
        Summary:`,
    });
    // Google GenAI SDK exposes text() method, not a string property
    const summary = typeof (response as any).text === 'function' ? (response as any).text() : (response as any).text;
    return summary;
  } catch (error) {
    console.error("Error summarizing text:", error);
    return "Failed to summarize text. Please check the console for details.";
  }
};

export const generateMeta = async (topic: string): Promise<{ title: string; description: string }> => {
    if (!API_KEY) throw new Error("API_KEY_MISSING");
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate an SEO-friendly meta title and meta description for a webpage about "${topic}". Return the response as a JSON object with "title" and "description" keys.
            
            Example:
            {
                "title": "Example Title | Your Brand",
                "description": "This is an example meta description that is optimized for search engines."
            }
            `,
            config: {
                responseMimeType: 'application/json'
            }
        });
        // Prefer SDK's text() method when available
        const text: string = typeof (response as any).text === 'function' ? (response as any).text() : (response as any).text;
        try {
            const parsed = JSON.parse(text);
            return parsed;
        } catch (parseErr) {
            console.error('Invalid JSON from model. Raw text:', text);
            throw new Error('INVALID_JSON');
        }
    } catch (error: any) {
        const code = error?.error?.code || error?.code;
        const status = error?.error?.status || error?.status;
        const msg: string | undefined = error?.error?.message || error?.message;
        if (code === 429 || status === 'RESOURCE_EXHAUSTED' || status === 429 || (typeof msg === 'string' && /quota|rate[- ]?limit|RESOURCE_EXHAUSTED/i.test(msg))) {
            throw new Error('RATE_LIMIT');
        }
        console.error("Error generating meta tags:", error);
        throw new Error('GENERATION_FAILED');
    }
};

export const removeBackground = async (base64Image: string, mimeType: string): Promise<string> => {
    if (!API_KEY) return "API Key not configured.";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: 'Remove the background from this image. Make the background transparent.',
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
        throw new Error("No image data returned from API.");

    } catch (error) {
        console.error("Error removing background:", error);
        throw new Error("Failed to remove background. Please check the console for details.");
    }
};
