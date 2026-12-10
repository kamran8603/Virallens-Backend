import { Request, Response } from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "all field are required" });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "user already exist" });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });
    return res.status(201).json({
      message: "user create suceesfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "all fields are required" });
    }
    const emailExist = await User.findOne({ email }).select("+password");

    if (!emailExist) {
      return res.status(401).json({ message: "Invalid email and password" });
    }
    const isPasswordMatch = await bcrypt.compare(password, emailExist.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: "Invalid email and password" });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT secret is missing");
    }
    const token = jwt.sign({ userId: emailExist._id.toString() }, secret, {
      expiresIn: "1d",
    });
    res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
});
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: emailExist._id,
        name: emailExist.name,
        email: emailExist.email,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = (req:Request, res:Response)=>{
    res.clearCookie("token",{
        httpOnly:true,
        secure:process.env.NODE_ENV==="production",
        sameSite:"lax",
        path:"/"
    })
    return res.status(200).json({message:"Logout successfull"});
}
