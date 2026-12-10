import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import Document from "../models/Document.js";
import { uploadFile } from "../services/storageServices.js";

export const uploadDocument= async(
    req:AuthRequest,
    res:Response
)=>{
 try{
if(!req.userId){
    return res.status(401).json({message:"Unauthorized"})
 }
 if(!req.file){
    return res.status(400).json({message:"Please upload a pdf "})
 }
 const { originalname, size, mimetype, buffer } = req.file;
 const storageKey = await uploadFile(originalname, buffer);
 const document = await Document.create({
    userId: req.userId,
    fileName: originalname,
    storageKey: storageKey,
    fileSize: size,
    mimeType: mimetype
});
return res.status(201).json({
    message: "Document uploaded successfully",
    document
});
 }
 catch(err){
console.log(err)
return res.status(500).json({message:"Faied to upload documents"})
 }
}


export default uploadDocument;