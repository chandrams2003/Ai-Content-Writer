import express from "express";
import { askGroq } from "../services/groqService.js";

const router = express.Router();

router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const messages = [
      {
        role: "user",
        content: message.trim(),
      },
    ];

    const answer = await askGroq(messages);

    res.json({
      success: true,
      answer,
    });

  } catch (error) {
    console.error("Groq Error:", error);

    res.status(500).json({
      success: false,
      message: "AI response failed",
    });
  }
});

export default router;