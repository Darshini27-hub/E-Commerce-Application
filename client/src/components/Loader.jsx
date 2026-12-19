const Loader = () => {
  return (
    <div className="flex flex-col items-center py-10">
      <div className="h-8 w-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 text-sm mt-2">Loading</p>
    </div>
  );
};

export default Loader;
