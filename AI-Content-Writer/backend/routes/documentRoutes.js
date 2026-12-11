import express from "express";
import Document from "../models/Document.js";

const router = express.Router();

// SAVE DOCUMENT
router.post("/", async (req, res) => {
  try {
    const {
      title,
      topic,
      content,
      contentType,
      wordCount,
      tone,
      quality
    } = req.body;

    if (!title || !topic || !content) {
      return res.status(400).json({
        success: false,
        message: "Title, topic and content are required"
      });
    }

    const document = await Document.create({
      title,
      topic,
      content,
      contentType,
      wordCount,
      tone,
      quality
    });

    res.status(201).json({
      success: true,
      message: "Document saved successfully",
      document
    });

  } catch (error) {
    console.error("Save document error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save document"
    });
  }
});


// GET ALL DOCUMENTS
router.get("/", async (req, res) => {
  try {
    const documents = await Document.find()
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      documents
    });

  } catch (error) {
    console.error("Fetch documents error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch documents"
    });
  }
});


// GET SINGLE DOCUMENT
router.get("/:id", async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.json({
      success: true,
      document
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid document ID"
    });
  }
});


// UPDATE DOCUMENT
router.put("/:id", async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.json({
      success: true,
      message: "Document updated successfully",
      document
    });

  } catch (error) {
    console.error("Update document error:", error);

    res.status(400).json({
      success: false,
      message: "Failed to update document"
    });
  }
});


// DELETE DOCUMENT
router.delete("/:id", async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(
      req.params.id
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid document ID"
    });
  }
});

export default router;