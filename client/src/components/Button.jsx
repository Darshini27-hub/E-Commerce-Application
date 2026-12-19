const colors = {
  indigo: "bg-indigo-600 hover:bg-indigo-700 text-white",
  gray: "bg-slate-200 hover:bg-slate-300 text-slate-800",
  red: "bg-red-600 hover:bg-red-700 text-white",
  green: "bg-emerald-600 hover:bg-emerald-700 text-white",
  outline: "border border-indigo-600 text-indigo-600 hover:bg-indigo-50",
};

const Button = ({ children, color = "indigo", type = "button", className = "", ...rest }) => {
  return (
    <button
      type={type}
      className={"rounded px-4 py-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed " + colors[color] + " " + className}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
