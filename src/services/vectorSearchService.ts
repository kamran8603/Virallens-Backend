import mongoose from "mongoose";
import DocumentChunk from "../models/DocumentChunk.js";
import { generateEmbedding } from "./embeddingService.js";

export const searchRelevantChunks = async (
    userId: string,
    question: string,
    limit: number = 5
) => {

  
    const queryVector = await generateEmbedding(question);

  
    const results = await DocumentChunk.aggregate([
        {
            $vectorSearch: {
                index: "document_vector_index",
                path: "embedding",
                queryVector: queryVector,
                numCandidates: 100,
                limit: limit,
                filter: {
                    userId: new mongoose.Types.ObjectId(userId)
                }
            }
        },
        {
            $project: {
                _id: 0,
                documentId: 1,
                pageNumber: 1,
                chunkIndex: 1,
                version: 1,
                text: 1,
                score: {
                    $meta: "vectorSearchScore"
                }
            }
        }
    ]);

    return results;
};