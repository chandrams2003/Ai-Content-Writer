export const checkGrammar = async (content) => {
  try {
    const response = await fetch(
      "https://api.languagetool.org/v2/check",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          text: content,
          language: "en-US",
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Grammar API request failed");
    }

    const data = await response.json();

    const errors = data.matches || [];

    let score = 100;

    // Deduct points based on number of detected issues
    score -= errors.length * 3;

    score = Math.max(0, score);

    return {
      status: "checked",
      score,
      errors: errors.map((error) => ({
        message: error.message,
        suggestion: error.replacements?.[0]?.value || null,
        offset: error.offset,
        length: error.length,
      })),
      errorCount: errors.length,
    };

  } catch (error) {
    console.error("Grammar check error:", error);

    return {
      status: "error",
      score: null,
      errors: [],
      errorCount: 0,
    };
  }
};