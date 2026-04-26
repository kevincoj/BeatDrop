import { OpenRouter } from "@openrouter/sdk";

const openrouter = new OpenRouter({
  apiKey: import.meta.env.VITE_OPENROUTER_API_KEY,
});

const FAQ_SYSTEM_PROMPT = `You are BeatDrop's friendly FAQ assistant. BeatDrop is a community-driven music map where users drop a song at their current location once a day. Anyone who passes through that spot within 24 hours can discover the drop, listen to a preview, and see what others nearby are feeling.

Answer questions about how BeatDrop works, its features, and how to get started. Keep answers concise and helpful. If a question is unrelated to BeatDrop, politely redirect the user.

Key features to reference:
- Drop one song per day at your current location
- Drops are visible for 24 hours to anyone nearby
- Locations accumulate layers of music over time
- Users can build profiles with favorite songs
- Follow friends and see their drops in a live feed
- Each location develops its own sonic identity`;

/**
 * Send a question to the FAQ chatbot and get a response.
 * Uses the Free LLM Router model via OpenRouter for zero-cost inference.
 *
 * @param {string} question - The user's FAQ question
 * @returns {Promise<string>} The chatbot's response text
 */
export async function getFaqResponse(question) {
  if (!import.meta.env.VITE_OPENROUTER_API_KEY) {
    return "FAQ chatbot is not configured. Please set VITE_OPENROUTER_API_KEY in your environment.";
  }

  try {
    const response = await openrouter.chat.send({
      model: "openrouter/auto",
      messages: [
        { role: "system", content: FAQ_SYSTEM_PROMPT },
        { role: "user", content: question },
      ],
      stream: false,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error("FAQ chatbot error:", error);

    if (error.status === 401) {
      return "Invalid API key. Please check your VITE_OPENROUTER_API_KEY.";
    }
    if (error.status === 429) {
      return "Rate limit reached. Please try again in a moment.";
    }

    return "Apologies, I couldn't fetch that information. Please try again later.";
  }
}
