import "dotenv/config";

import express from "express";
import cors from "cors";
import chatRoutes from "./routes/chatRoutes.js";
import connectDB from "./config/db.js";

// ---db connection---
await connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// ---chatbot routes---
app.use("/api", chatRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "AI Tourism Guide backend is running",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});