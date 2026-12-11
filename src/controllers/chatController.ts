import { AuthRequest } from "../middlewares/authMiddleware.js";
import { Response } from "express";
import { generateAnswer } from "../services/ragService.js";

export const chatWithDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
     return res.status(401).json({ message: "Unauthorized" });
    }
    const question = req.body?.question;
    if(typeof question !== "string" || !question.trim()){
        return res.status(400).json({message:"Question is required"})
    }
    const result = await generateAnswer(req.userId,question.trim());
    return res.status(200).json(result);
  } catch (err) {
    console.log(err);
    return res.status(500).json({
            message: "Failed to generate answer"
        });
  }
};
