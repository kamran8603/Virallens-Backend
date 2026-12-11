import dotenv from "dotenv";
import { generateEmbedding } from "./services/embeddingService.js";
const result = dotenv.config();

const testEmbedding = async ()=>{
    try{
        const embedding = await generateEmbedding(
            "Employees get annual leaves"
        );
        console.log("Embedding length:", embedding.length);
        console.log("Sample values:", embedding.slice(0, 5));

    }
    catch(err){
        console.log(err)
    }
}
testEmbedding();