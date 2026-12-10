import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import Document from "../models/Document.js";
import { deleteFile, uploadFile } from "../services/storageServices.js";
import mongoose from "mongoose";
import { extractPdfText } from "../services/pdfService.js";
import { chunkText } from "../services/chunkService.js";

export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a pdf " });
    }
    const { originalname, size, mimetype, buffer } = req.file;
    const pages = await extractPdfText(buffer)
    const chunks = chunkText(pages)
    console.log(pages)
    console.log("total chunks", chunks.length);
    const storageKey = await uploadFile(originalname, buffer);
    const document = await Document.create({
      userId: req.userId,
      fileName: originalname,
      storageKey: storageKey,
      fileSize: size,
      mimeType: mimetype,
    });
    return res.status(201).json({
      message: "Document uploaded successfully",
      document,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Faied to upload documents" });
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
export const deleteDocument=async(req:AuthRequest,res:Response)=>{
    try{
         if (!req.userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }
    const documentId = req.params.id;
    if(typeof documentId !== "string" || !mongoose.Types.ObjectId.isValid(documentId)){
        return res.status(400).json({message:"Invalid Document ID"})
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
await deleteFile(document.storageKey);
await document.deleteOne()
return res.status(200).json({message:"Documents deleted successfully"});

    }
    catch (err) {
    console.error(err);
    return res.status(500).json({
        message: "Failed to delete document"
    });
}
}

export default uploadDocument;
