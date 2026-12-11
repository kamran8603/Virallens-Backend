import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import connectDb from "./config/Database.js";
import documentRoutes from "./routes/documentRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors({
    origin: "http://localhost:3001",
    credentials: true
}));


app.use(cookieParser());
app.use(express.json());
app.use("/api/auth",authRoutes)
app.use("/api/documents", documentRoutes);
app.use("/api/chat", chatRoutes)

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