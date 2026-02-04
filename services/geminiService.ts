
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Gets the best move from Gemini for a given FEN position.
 */
export const getBestMove = async (fen: string, history: string[]): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a Grandmaster-level chess engine. 
      Analyze the current game state provided in FEN notation.
      FEN: ${fen}
      Move History: ${history.join(', ')}
      
      Respond with ONLY the best move in Standard Algebraic Notation (SAN), e.g., "e4", "Nf3", "O-O", "Qxd5+".
      Do not include any other text or explanation.`,
      config: {
        temperature: 0.2,
        topP: 0.8,
        thinkingConfig: { thinkingBudget: 0 }
      },
    });

    const move = response.text?.trim();
    return move || null;
  } catch (error) {
    console.error("Gemini AI failed to provide a move:", error);
    return null;
  }
};
