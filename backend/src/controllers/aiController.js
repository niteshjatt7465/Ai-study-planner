const { validationResult } = require("express-validator");
const ChatHistory = require("../models/ChatHistory");
const UserMemory = require("../models/UserMemory");
const StudyPlan = require("../models/StudyPlan");
const { generateGabbruReply, updateMemoryFromConversation } = require("../services/aiService");

const summarizeLatestPlanner = async (userId) => {
  const latestPlan = await StudyPlan.findOne({ userId }).sort({ createdAt: -1 });
  if (!latestPlan) return null;

  const topSubjects = latestPlan.subjects.map((s) => `${s.name}(${s.difficulty})`).join(", ");
  return `Latest plan: ${topSubjects}. ${latestPlan.studyHoursPerDay}h/day till ${new Date(
    latestPlan.examDate
  ).toLocaleDateString("en-IN")}.`;
};

const chatWithGabbru = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message } = req.body;
    const userId = req.user.id;

    const [memory, shortTermHistory, plannerSummary] = await Promise.all([
      UserMemory.findOne({ userId }),
      ChatHistory.find({ userId }).sort({ createdAt: -1 }).limit(10),
      summarizeLatestPlanner(userId),
    ]);

    await ChatHistory.create({ userId, role: "user", content: message });

    let reply;
    try {
      reply = await generateGabbruReply({
        user: req.user,
        message,
        shortTermHistory: shortTermHistory.reverse(),
        memory,
        plannerSummary,
      });
    } catch (error) {
      reply = "Bhai thoda issue aa gaya 😅, dubara try kar";
    }

    await ChatHistory.create({
      userId,
      role: "assistant",
      content: reply,
    });

    try {
      const updated = await updateMemoryFromConversation({
        userMessage: message,
        assistantMessage: reply,
        memory,
      });

      await UserMemory.findOneAndUpdate(
        { userId },
        {
          userId,
          profileSummary: updated.profileSummary || memory?.profileSummary || "",
          goals: Array.isArray(updated.goals) ? updated.goals.slice(0, 12) : memory?.goals || [],
          preferences: Array.isArray(updated.preferences)
            ? updated.preferences.slice(0, 12)
            : memory?.preferences || [],
          lastActiveAt: new Date(),
        },
        { upsert: true, new: true }
      );
    } catch (error) {
      // Memory extraction is best-effort; chat reply should still succeed.
    }

    return res.status(200).json({ reply });
  } catch (error) {
    return next(error);
  }
};

const getChatHistory = async (req, res, next) => {
  try {
    const history = await ChatHistory.find({ userId: req.user.id }).sort({ createdAt: 1 }).limit(80);
    return res.status(200).json({ history });
  } catch (error) {
    return next(error);
  }
};

module.exports = { chatWithGabbru, getChatHistory };
