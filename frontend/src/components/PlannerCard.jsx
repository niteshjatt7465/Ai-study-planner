import { motion } from "framer-motion";

const MotionDiv = motion.div;

const PlannerCard = ({ plan, onDelete, deleting }) => (
  <MotionDiv
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-2xl border border-slate-200/70 bg-white/70 p-5 text-slate-900 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:text-white"
  >
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-semibold">
        Plan created {new Date(plan.createdAt).toLocaleDateString("en-IN")}
      </h3>
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-violet-500/30 px-3 py-1 text-xs uppercase tracking-wide">
          {plan.studyHoursPerDay} hrs/day
        </span>
        <button
          type="button"
          onClick={() => onDelete(plan._id)}
          disabled={deleting}
          className="rounded-full bg-red-500/25 px-3 py-1 text-xs font-medium text-red-100 transition hover:bg-red-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {deleting ? "Removing..." : "Remove"}
        </button>
      </div>
    </div>
    <p className="mb-4 text-sm text-slate-600 dark:text-slate-200">
      Exam date: {new Date(plan.examDate).toLocaleDateString("en-IN")}
    </p>
    <div className="space-y-4">
      {plan.schedule.slice(0, 7).map((day) => (
        <div
          key={`${plan._id}-${day.day}`}
          className="rounded-xl bg-slate-900/5 p-3 dark:bg-black/20"
        >
          <p className="mb-1 font-medium">{day.day}</p>
          <p className="mb-2 text-xs text-slate-500 dark:text-slate-300">{day.date}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-100">
            {day.tasks.map((task, taskIndex) => (
              <li key={`${plan._id}-${day.day}-${taskIndex}`}>{task}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </MotionDiv>
);

export default PlannerCard;
