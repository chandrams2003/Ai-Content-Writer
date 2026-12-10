import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export const generateContent = async ({
  topic,
  contentType,
  wordCount,
  tone
}) => {
  const prompt = `
You are an expert content writer.

Create a high-quality ${contentType} about:

"${topic}"

Requirements:
- Approximately ${wordCount} words
- Tone: ${tone}
- Write naturally and clearly
- Avoid unnecessary repetition
- Use proper headings where appropriate
- Keep paragraphs readable
- Provide useful and relevant information
- Do not add explanations about being an AI
- Return only the finished content
`;

  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      {
        role: "system",
        content:
          "You are a professional content writer who produces clear, natural and useful content."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 4000
  });

  return completion.choices[0].message.content;
};
export const rewriteContent = async ({ text, tone }) => {
  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      {
        role: "system",
        content: `
          You are an expert content editor.
          Rewrite the provided text using the requested tone.
          Preserve the original meaning and important information.
          Improve clarity, grammar and readability.
          Return only the rewritten text.
        `,
      },
      {
        role: "user",
        content: `
          Rewrite this text in a ${tone} tone:

          ${text}
        `,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  return completion.choices[0].message.content.trim();
};