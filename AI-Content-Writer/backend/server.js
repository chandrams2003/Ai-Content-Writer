import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import connectDB from "./config/db.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.json({
    message: "InkPilot API is running"
  });
});

const startServer = async () => {
  try {
    await connectDB();

    const { default: contentRoutes } = await import(
  "./routes/contentRoutes.js"
);

const { default: documentRoutes } = await import(
  "./routes/documentRoutes.js"
);

app.use("/api/content", contentRoutes);
app.use("/api/documents", documentRoutes);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();