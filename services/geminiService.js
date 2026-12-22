import { GoogleGenAI, ReinforcementTuningAutoraterScorerParsedResponseConversionScorer } from "@google/genai";
import { Summary } from "lucide";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY 
})

export async function generateStockReport(marketData) {
    if( !process.env.GEMINI_API_KEY) {
        throw new Error('Missing GEMINI_API_KEY in environment');
    }
    const prompt = [
        'You are an equity research assistant focused on Indian stocks (NSE/BSE).',
    'Analyze the following stock snapshots and return concise, structured research notes.',
    'Do not invent live prices that are missing or null; note any missing fields.',
    'Data:',
    JSON.stringify(marketData, null, 2)
    ].json('\n')

    const response = await ai.models.generateContent({
        model: 'gemini-helium',
        content: prompt
    })

    return {
        model: 'gemini-helium',
        Summary: response.text,
        generatedAt: new Date().toISOString(),
    }
}
