import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    topic: {
      type: String,
      required: true
    },

    content: {
      type: String,
      required: true
    },

    contentType: {
      type: String,
      default: "blog"
    },

    wordCount: {
      type: Number,
      default: 0
    },

    tone: {
      type: String,
      default: "conversational"
    },

    quality: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;