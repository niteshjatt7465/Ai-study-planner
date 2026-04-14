const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const formatDate = (date) =>
  date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const difficultyWeight = {
  easy: 1,
  medium: 1.4,
  hard: 1.8,
};

const buildWeightedQueue = (subjects) => {
  const queue = [];

  subjects.forEach((subject) => {
    const weight = Math.max(1, Math.round(difficultyWeight[subject.difficulty] || 1.4));
    for (let i = 0; i < weight; i += 1) {
      queue.push(subject.name);
    }
  });

  return queue.length ? queue : ["General Revision"];
};

const generateStudySchedule = ({ subjects, studyHoursPerDay, examDate }) => {
  const today = new Date();
  const targetDate = new Date(examDate);
  const msInDay = 24 * 60 * 60 * 1000;
  const daysLeft = Math.max(1, Math.ceil((targetDate - today) / msInDay));
  const totalDays = Math.min(daysLeft, 21);

  const weightedSubjects = buildWeightedQueue(subjects);
  const schedule = [];

  for (let i = 0; i < totalDays; i += 1) {
    const currentDate = addDays(today, i);
    const slots = Math.max(2, Math.min(6, studyHoursPerDay));
    const tasks = [];

    for (let slot = 0; slot < slots; slot += 1) {
      const idx = (i * slots + slot) % weightedSubjects.length;
      const subject = weightedSubjects[idx];
      const type = slot === slots - 1 ? "Revision + quiz" : "Focused study";
      tasks.push(`${type}: ${subject} (${Math.max(30, Math.floor((studyHoursPerDay * 60) / slots))} min)`);
    }

    if ((i + 1) % 7 === 0) {
      tasks.push("Weekly mock test + mistake review");
    }

    schedule.push({
      day: `Day ${i + 1}`,
      date: formatDate(currentDate),
      tasks,
    });
  }

  return schedule;
};

module.exports = { generateStudySchedule };
