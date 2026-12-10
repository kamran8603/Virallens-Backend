import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";
import uploadDocument from "../controllers/documentControllers.js";

const router = Router();
router.post("/upload", authMiddleware,upload.single("file"),uploadDocument);

export default router;