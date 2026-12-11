import dotenv from "dotenv";
import mongoose from "mongoose";

import { searchRelevantChunks } from "./services/vectorSearchService.js";
import connectDb from "./config/Database.js";

dotenv.config();

const testVectorSearch = async () => {
    try {
        await connectDb();
console.log("Connection state:", mongoose.connection.readyState);
console.log("Database name:", mongoose.connection.name);
        const userId = "6b1a91247fdf1dd59be648b8";

        const question = "What is my technical experience?";

        const results = await searchRelevantChunks(
            userId,
            question
        );

        console.log("Total results:", results.length);

        console.log(results);

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

testVectorSearch();