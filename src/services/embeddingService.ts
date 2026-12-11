import { GoogleGenAI } from "@google/genai";
export const generateEmbedding = async(
    text:string
):Promise<number[]> =>{
    try{
        const apikey = process.env.GEMINI_API_KEY;
        if(!apikey){
            throw new Error("Gemini api key is missing")
        }
        const ai = new GoogleGenAI({apiKey:apikey})
        const response = await ai.models.embedContent({
            model:"gemini-embedding-001",
            contents:text
        })
        const  embedding = response.embeddings?.[0]?.values;
        if(!embedding || embedding.length ===0){
            throw new Error("Failed to generate embedding")
        }
        return embedding;

    }
    catch(err){
        throw err;
    }
}