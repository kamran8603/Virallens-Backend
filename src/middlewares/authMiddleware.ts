import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
export interface AuthRequest extends Request {
  userId?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try{
    const token = req.cookies?.token;
 if (typeof token !== "string" || !token) {
    return res.status(401).json({
        message: "Unauthorized access"
    });
}
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json("internal server Error");
  }
  const decode = jwt.verify(token, secret,{
    algorithms:["HS256"],
  });
  if(typeof decode === "string" || typeof decode.userId !== "string" || !decode.userId){
    return res.status(401).json({message:"Invalid Token"})
  }
    req.userId = decode.userId;

    next();

  }
  catch(err){
 console.log(err)
 return res.status(401).json({message:"Invalid Or expired token"})
  }
};
