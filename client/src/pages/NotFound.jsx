import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="text-center py-16">
      <h1 className="text-5xl font-bold text-slate-800">404</h1>
      <p className="text-slate-500 my-3">This page does not exist.</p>
      <Link to="/" className="inline-block bg-indigo-600 text-white rounded px-4 py-2 text-sm">
        Go home
      </Link>
    </div>
  );
};

export default NotFound;
