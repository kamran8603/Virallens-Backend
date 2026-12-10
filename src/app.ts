import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import connectDb from "./config/Database.js";

dotenv.config();

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use("/api/auth",authRoutes)
app.use("/api/auth", authRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req: Request, res: Response) => {
    res.send("Hello World");
});




const startServer = async (): Promise<void> => {
    await connectDb();

    app.listen(process.env.PORT, () => {
        console.log(`Server is running on port ${process.env.PORT}`);
    });
};

startServer();