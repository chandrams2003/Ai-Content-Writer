import express from "express";
import { generateContent } from "../services/aiService.js";
import { analyzeContent } from "../services/qualityService.js";
import { rewriteContent } from "../services/aiService.js";

const router = express.Router();

router.post("/rewrite", async (req, res) => {
  try {
    const { text, tone } = req.body;

    
    if (typeof text !== "string" || !text.trim()) {
  return res.status(400).json({
    success: false,
    message: "Valid text is required",
  });
}

    const rewrittenText = await rewriteContent({
      text,
      tone: tone || "Professional",
    });

    res.status(200).json({
      success: true,
      rewrittenText,
    });

  } catch (error) {
    console.error("Rewrite error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to rewrite content",
    });
  }
});
router.post("/generate", async (req, res) => {
  try {
    const {
      topic,
      contentType,
      wordCount,
      tone
    } = req.body;

    if (!topic) {
      return res.status(400).json({
        message: "Topic is required"
      });
    }

    // -------------------------
    // Generate AI Content
    // -------------------------

    const content = await generateContent({
      topic,
      contentType: contentType || "blog",
      wordCount: wordCount || 1000,
      tone: tone || "natural"
    });

    // -------------------------
    // Analyze Content
    // -------------------------

    const quality = await analyzeContent({
      content,
      topic
    });

    // -------------------------
    // Send Response
    // -------------------------

    res.json({
      success: true,
      content,
      quality
    });

  } catch (error) {
    console.error("Generation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate content"
    });
  }
});

export default router;