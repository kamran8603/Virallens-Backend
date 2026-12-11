import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { chatWithDocument } from "../controllers/chatController.js";


const router = Router();

router.post("/", authMiddleware, chatWithDocument);

export default router;