import DocumentChunk from "../models/DocumentChunk.js";
import { generateEmbedding } from "./embeddingService.js";
import type { TextChunk } from "./chunkService.js";
import { Types } from "mongoose";

export const processDocumentChunks = async (
    userId: string,
    documentId: string,
    chunks: TextChunk[],
    version: number = 1
): Promise<void> => {

    try {
        if (chunks.length === 0) {
            throw new Error("No text chunks found");
        }

        const processedChunks = [];

        for (const chunk of chunks) {

            const embedding = await generateEmbedding(chunk.text);

            if (
                embedding.length !== 3072 ||
                !embedding.every(Number.isFinite)
            ) {
                throw new Error("Invalid embedding");
            }

            processedChunks.push({
                userId: new Types.ObjectId(userId),
                documentId: new Types.ObjectId(documentId),
                pageNumber: chunk.pageNumber,
                chunkIndex: chunk.chunkIndex,
                text: chunk.text,
                embedding: embedding,
                version: version
            });
        }

        await DocumentChunk.insertMany(processedChunks);

    } catch (err) {
        throw err;
    }
};