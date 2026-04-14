const buildEndpoint = () => `${process.env.AI_BASE_URL || "https://api.openai.com/v1"}/chat/completions`;

const callLLM = async ({ messages, temperature = 0.9, maxTokens = 900, responseFormat }) => {
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("AI_API_KEY is missing. Please configure backend environment variables.");
  }

  const payload = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
    ...(responseFormat ? { response_format: responseFormat } : {}),
  };

  const response = await fetch(buildEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI provider error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("AI response content missing.");
  }

  return content;
};

const generateStudyPlanFromAI = async ({ name, subjects, studyHoursPerDay, examDate }) => {
  const subjectList = subjects.map((s) => `- ${s.name} (${s.difficulty})`).join("\n");
  const prompt = `
You are an expert academic strategist. Build a practical and personalized study plan in JSON only.

Student name: ${name || "Student"}
Subjects:
${subjectList}
Study hours per day: ${studyHoursPerDay}
Exam date: ${examDate}
Current date: ${new Date().toISOString()}

Rules:
1) Return valid JSON object only (no markdown).
2) JSON shape must be: { "schedule": [ { "day": "Day 1", "date": "Mon, 24 Mar 2026", "tasks": ["..."] } ] }.
3) Create between 7 and 21 days.
4) Prioritize harder subjects with more repetitions.
5) Every day should have 3-6 actionable tasks.
6) Add weekly review and mock-test strategy where relevant.
7) Keep task text concise and student-friendly.
`;

  const content = await callLLM({
    messages: [
      { role: "system", content: "You generate strict JSON study plans with high quality." },
      { role: "user", content: prompt },
    ],
    temperature: 0.95,
    responseFormat: { type: "json_object" },
  });

  const parsed = JSON.parse(content);
  if (!Array.isArray(parsed.schedule) || parsed.schedule.length === 0) {
    throw new Error("Invalid schedule format received from AI.");
  }
  return parsed.schedule;
};

const generateGabbruReply = async ({ user, message, shortTermHistory, memory, plannerSummary }) => {
  const memoryText = memory
    ? `Profile: ${memory.profileSummary || "N/A"}\nGoals: ${(memory.goals || []).join(", ") || "N/A"}\nPreferences: ${(memory.preferences || []).join(", ") || "N/A"}`
    : "No long-term memory yet.";

  const historyText = shortTermHistory
    .map((item) => `${item.role === "assistant" ? "Gabbru" : "User"}: ${item.content}`)
    .join("\n");

  const prompt = `
You are "Gabbru", a friendly desi AI study buddy.
Personality:
- Speak naturally in Hinglish.
- Tone: warm, practical, thoda funny but never rude.
- Never sound robotic.
- Keep answers contextual and useful.

User: ${user.name}
Long-term memory:
${memoryText}

Recent chat context:
${historyText || "No previous context"}

Current user message:
${message}

Planner summary (if available):
${plannerSummary || "No planner data"}

Instructions:
1) Respond dynamically, never copy fixed templates.
2) If user asks planning questions, give structured mini-action plan.
3) Ask one smart follow-up question when helpful.
4) Use short paragraphs + emoji occasionally.
5) Keep answer under 180 words.
`;

  return callLLM({
    messages: [
      { role: "system", content: "You are Gabbru, an empathetic Hinglish study coach." },
      { role: "user", content: prompt },
    ],
    temperature: 1,
    maxTokens: 500,
  });
};

const updateMemoryFromConversation = async ({ userMessage, assistantMessage, memory }) => {
  const prompt = `
Extract useful long-term memory for a student assistant from conversation.
Current memory:
${JSON.stringify(memory || {}, null, 2)}

Latest user message:
${userMessage}

Assistant reply:
${assistantMessage}

Return JSON only with shape:
{
  "profileSummary": "string",
  "goals": ["..."],
  "preferences": ["..."]
}
Keep it concise and factual.
`;

  const content = await callLLM({
    messages: [
      { role: "system", content: "You extract concise user memory in strict JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
    responseFormat: { type: "json_object" },
  });

  return JSON.parse(content);
};

module.exports = {
  generateStudyPlanFromAI,
  generateGabbruReply,
  updateMemoryFromConversation,
};
