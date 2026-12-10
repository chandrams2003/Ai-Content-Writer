export const detectAI = async (content) => {
  try {

    // AI detection provider will be connected here.

    return {
      status: "not_configured",
      aiLikelihood: null,
      classification: null,
      confidence: null,
    };

  } catch (error) {
    console.error("AI detection error:", error);

    return {
      status: "error",
      aiLikelihood: null,
      classification: null,
      confidence: null,
    };
  }
};