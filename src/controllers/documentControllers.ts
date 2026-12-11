import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import Document from "../models/Document.js";
import { deleteFile, uploadFile } from "../services/storageServices.js";
import mongoose from "mongoose";
import { extractPdfText } from "../services/pdfService.js";
import { chunkText } from "../services/chunkService.js";
import { processDocumentChunks } from "../services/documentsProcessingService.js";
import DocumentChunk from "../models/DocumentChunk.js";

export const uploadDocument = async (
    req: AuthRequest,
    res: Response
) => {
    let documentId: string | undefined;
    let storageKey: string | undefined;

    try {
        if (!req.userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF"
            });
        }

        const { originalname, size, mimetype, buffer } = req.file;

       
        const pages = await extractPdfText(buffer);

       
        const chunks = chunkText(pages);

        if (chunks.length === 0) {
            return res.status(422).json({
                message: "No readable text found in PDF"
            });
        }

      
        storageKey = await uploadFile(originalname, buffer);

       
        const document = await Document.create({
            userId: req.userId,
            fileName: originalname,
            storageKey: storageKey,
            fileSize: size,
            mimeType: mimetype,
            status: "processing"
        });

        documentId = document._id.toString();

      
        await processDocumentChunks(
            req.userId,
            documentId,
            chunks,
            document.version
        );

       
        document.status = "completed";
        await document.save();

        return res.status(201).json({
            message: "Document uploaded and processed successfully",
            document
        });

    } catch (err) {

        console.error("Document processing failed");

        try {
            if (documentId) {
                await DocumentChunk.deleteMany({
                    documentId: documentId
                });

                await Document.findByIdAndUpdate(
                    documentId,
                    { status: "failed" }
                );
            } else if (storageKey) {
                await deleteFile(storageKey);
            }
        } catch {
            console.error("Document cleanup failed");
        }

        return res.status(500).json({
            message: "Failed to process document"
        });
    }
};

export const getAllDocuments = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }
    const documents = await Document.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ message: "Documents fetch successfully",documents });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Failed to fetch the documents" });
  }
};
export const deleteDocument = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const documentId = req.params.id;

        if (
            typeof documentId !== "string" ||
            !mongoose.Types.ObjectId.isValid(documentId)
        ) {
            return res.status(400).json({
                message: "Invalid Document ID"
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            userId: req.userId
        });

        if (!document) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        // Prevent retrieval during deletion
        document.status = "failed";
        await document.save();

        // Delete all chunks and embeddings
        await DocumentChunk.deleteMany({
            documentId: documentId,
            userId: req.userId
        });

        // Delete original PDF
        await deleteFile(document.storageKey);

        // Delete document metadata
        await document.deleteOne();

        return res.status(200).json({
            message: "Document and embeddings deleted successfully"
        });

    } catch (err) {
        console.error("Document deletion failed");

        return res.status(500).json({
            message: "Failed to delete document"
        });
    }
};
export const updateDocument = async (
    req: AuthRequest,
    res: Response
) => {
    let newStorageKey: string | undefined;
    let newVersion: number | undefined;
    let committed = false;

    try {
        if (!req.userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const documentId = req.params.id;

        if (
            typeof documentId !== "string" ||
            !mongoose.Types.ObjectId.isValid(documentId)
        ) {
            return res.status(400).json({
                message: "Invalid document ID"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload updated PDF"
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            userId: req.userId,
            status: "completed"
        });

        if (!document) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        const oldVersion = document.version;
        const oldStorageKey = document.storageKey;

        newVersion = oldVersion + 1;

        const { originalname, buffer, size, mimetype } = req.file;

        const pages = await extractPdfText(buffer);
        const chunks = chunkText(pages);

        if (chunks.length === 0) {
            return res.status(422).json({
                message: "No readable text found"
            });
        }

        newStorageKey = await uploadFile(originalname, buffer);

        await processDocumentChunks(
            req.userId,
            documentId,
            chunks,
            newVersion
        );

        document.fileName = originalname;
        document.storageKey = newStorageKey;
        document.fileSize = size;
        document.mimeType = mimetype;
        document.version = newVersion;

        await document.save();

        committed = true;

        // Remove old version data
        try {
            await DocumentChunk.deleteMany({
                documentId,
                userId: req.userId,
                version: oldVersion
            });

            await deleteFile(oldStorageKey);

        } catch {
            console.error("Old version cleanup failed");
        }

        return res.status(200).json({
            message: "Document updated successfully",
            document
        });

    } catch (err) {

        if (!committed) {
            try {
                if (newVersion !== undefined && newStorageKey) {
                    await DocumentChunk.deleteMany({
                        documentId: req.params.id,
                        userId: req.userId,
                        version: newVersion
                    });
                }

                if (newStorageKey) {
                    await deleteFile(newStorageKey);
                }
            } catch {
                console.error("Update cleanup failed");
            }
        }

        return res.status(500).json({
            message: "Failed to update document"
        });
    }
};

export default uploadDocument;
