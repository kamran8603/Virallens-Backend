import type { PdfPage } from "./pdfServices.js";

export interface TextChunk {
    pageNumber: number;
    chunkIndex: number;
    text: string;
}

export const chunkText = (
    pages: PdfPage[],
    chunkSize: number = 1000,
    overlap: number = 200
): TextChunk[] => {

    if (
        !Number.isInteger(chunkSize) ||
        !Number.isInteger(overlap) ||
        chunkSize <= 0 ||
        overlap < 0 ||
        overlap >= chunkSize
    ) {
        throw new Error("Invalid chunk size or overlap");
    }

    const chunks: TextChunk[] = [];

    for (const page of pages) {

        const text = page.text.trim();
        let chunkIndex = 0;

        for (
            let start = 0;
            start < text.length;
            start += chunkSize - overlap
        ) {
            const end = start + chunkSize;
            const chunk = text.slice(start, end);

            chunks.push({
                pageNumber: page.pageNumber,
                chunkIndex: chunkIndex,
                text: chunk
            });

            chunkIndex++;

            if (end >= text.length) {
                break;
            }
        }
    }

    return chunks;
};