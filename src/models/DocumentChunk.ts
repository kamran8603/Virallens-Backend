import { model, Types, Schema } from "mongoose";

interface IDocumentChunk {
    userId: Types.ObjectId;
    documentId: Types.ObjectId;
    pageNumber: number;
    chunkIndex: number;
    text: string;
    embedding: number[];
    version: number;
}

const documentChunkSchema = new Schema<IDocumentChunk>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        documentId: {
            type: Schema.Types.ObjectId,
            ref: "Document",
            required: true,
            index: true
        },
        pageNumber: {
            type: Number,
            required: true
        },
        chunkIndex: {
            type: Number,
            required: true
        },
        text: {
            type: String,
            required: true
        },
        embedding: {
            type: [Number],
            required: true
        },
        version: {
            type: Number,
            default: 1
        }
    },
    {
        timestamps: true
    }
);

const DocumentChunk = model<IDocumentChunk>(
    "DocumentChunk",
    documentChunkSchema
);

export default DocumentChunk;