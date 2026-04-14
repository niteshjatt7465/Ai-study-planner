const Loader = ({ label = "Loading..." }) => (
  <div className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-200">
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900/20 border-t-slate-900/60 dark:border-white/30 dark:border-t-white" />
    {label}
  </div>
);

export default Loader;
