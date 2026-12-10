import { Router,Response } from "express"
import { login, logout, signup } from "../controllers/authControllers.js";
import { authMiddleware, AuthRequest } from "../middlewares/authMiddleware.js";

const router = Router();
router.post("/signup", signup)
router.post("/login", login)
router.get("/profile", authMiddleware,(req:AuthRequest, res:Response)=>{
return res.status(200).json({message:"protected route accessed successfully",
    userId:req.userId
})
})
router.post("/logout", logout);
export  default router;