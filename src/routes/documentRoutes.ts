import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";
import  {uploadDocument, getAllDocuments, deleteDocument} from "../controllers/documentControllers.js";

const router = Router();
router.post("/upload", authMiddleware,upload.single("file"),uploadDocument);
router.get("/", authMiddleware, getAllDocuments);
router.delete("/:id", authMiddleware,deleteDocument)
export default router;