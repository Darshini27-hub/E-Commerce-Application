import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getDashboard } from "../services/dashboardService";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { formatPrice, formatDate } from "../utils/helpers";

const CustomerDashboard = () => {
  const { data, loading, error } = useFetch(getDashboard);

  if (loading) return <Loader />;
  if (error) return <p className="text-red-600">{error}</p>;

  const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-3">My Dashboard</h1>

      <div className="flex gap-2 mb-4">
        <Link to="/cart" className="border border-indigo-600 text-indigo-600 rounded px-4 py-2 text-sm">Go to cart</Link>
        <Link to="/products" className="border border-indigo-600 text-indigo-600 rounded px-4 py-2 text-sm">Browse products</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {statuses.map((s) => (
          <div key={s} className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-2xl font-bold text-slate-800">{data.statusCounts[s]}</p>
            <StatusBadge status={s} />
          </div>
        ))}
      </div>

      <h2 className="text-lg font-semibold text-slate-800 mb-2">Recent orders</h2>
      {data.recentOrders.length === 0 && <p className="text-slate-500">You have not placed any order yet.</p>}
      <div className="space-y-2">
        {data.recentOrders.map((o) => (
          <div key={o._id} className="bg-white rounded-lg shadow p-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <Link to={"/orders/" + o._id} className="text-indigo-600 font-medium">{o.orderNumber}</Link>
            <span className="text-slate-500">{formatDate(o.createdAt)}</span>
            <span>{formatPrice(o.grandTotal)}</span>
            <StatusBadge status={o.status} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomerDashboard;
