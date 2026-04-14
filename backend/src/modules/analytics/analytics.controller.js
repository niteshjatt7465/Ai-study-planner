const StudyPlan = require("../../models/StudyPlan");
const ChatHistory = require("../../models/ChatHistory");
const LoginActivity = require("../../models/LoginActivity");
const UserMemory = require("../../models/UserMemory");
const Note = require("../notes/note.model");

const pickLatestDate = (...values) => {
  const dates = values.filter(Boolean).map((d) => new Date(d));
  if (!dates.length) return null;
  return new Date(Math.max(...dates.map((d) => d.getTime())));
};

const formatDayKey = (date) => {
  const yyyy = date.getFullYear();
  const mm = `${date.getMonth() + 1}`.padStart(2, "0");
  const dd = `${date.getDate()}`.padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const buildDailySeries = (startDate, endDate, maps) => {
  const series = [];
  const current = new Date(startDate);
  while (current <= endDate) {
    const key = formatDayKey(current);
    series.push({
      day: key,
      plans: maps.plans.get(key) || 0,
      notes: maps.notes.get(key) || 0,
      chats: maps.chats.get(key) || 0,
    });
    current.setDate(current.getDate() + 1);
  }
  return series;
};

const aggregateDailyCounts = async ({ model, userId, dateField, extraMatch = {} }) => {
  const results = await model
    .aggregate([
      {
        $match: {
          userId,
          ...extraMatch,
        },
      },
      {
        $project: {
          day: { $dateToString: { format: "%Y-%m-%d", date: `$${dateField}` } },
        },
      },
      { $group: { _id: "$day", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    .allowDiskUse(true);

  const map = new Map();
  for (const row of results) map.set(row._id, row.count);
  return map;
};

const overview = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [plansCount, notesCount, chatUsageCount, latestPlan, latestChat, latestNote, latestLogin, memory] =
      await Promise.all([
        StudyPlan.countDocuments({ userId }),
        Note.countDocuments({ userId }),
        ChatHistory.countDocuments({ userId, role: "user" }),
        StudyPlan.findOne({ userId }).sort({ createdAt: -1 }).select("createdAt"),
        ChatHistory.findOne({ userId }).sort({ createdAt: -1 }).select("createdAt"),
        Note.findOne({ userId }).sort({ updatedAt: -1 }).select("updatedAt"),
        LoginActivity.findOne({ userId }).sort({ loggedInAt: -1 }).select("loggedInAt"),
        UserMemory.findOne({ userId }).select("lastActiveAt"),
      ]);

    const lastActivity = pickLatestDate(
      memory?.lastActiveAt,
      latestPlan?.createdAt,
      latestChat?.createdAt,
      latestNote?.updatedAt,
      latestLogin?.loggedInAt
    );

    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const matchRange = { $gte: start, $lte: end };

    const [plansDaily, notesDaily, chatsDaily] = await Promise.all([
      StudyPlan.aggregate([
        { $match: { userId, createdAt: matchRange } },
        { $project: { day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } } } },
        { $group: { _id: "$day", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Note.aggregate([
        { $match: { userId, updatedAt: matchRange } },
        { $project: { day: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } } } },
        { $group: { _id: "$day", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      ChatHistory.aggregate([
        { $match: { userId, role: "user", createdAt: matchRange } },
        { $project: { day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } } } },
        { $group: { _id: "$day", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const plansMap = new Map(plansDaily.map((d) => [d._id, d.count]));
    const notesMap = new Map(notesDaily.map((d) => [d._id, d.count]));
    const chatsMap = new Map(chatsDaily.map((d) => [d._id, d.count]));

    const daily = buildDailySeries(start, end, { plans: plansMap, notes: notesMap, chats: chatsMap });

    return res.status(200).json({
      totalStudyPlansCreated: plansCount,
      totalNotes: notesCount,
      chatUsageCount,
      lastActivity,
      daily,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { overview };
