const Loader = ({ label = "Loading..." }) => (
  <div className="inline-flex items-center gap-2 text-sm text-slate-200">
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
    {label}
  </div>
);

export default Loader;
