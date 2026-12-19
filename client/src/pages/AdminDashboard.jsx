import useFetch from "../hooks/useFetch";
import { getDashboard } from "../services/dashboardService";
import Loader from "../components/Loader";
import { formatPrice } from "../utils/helpers";

const AdminDashboard = () => {
  const { data, loading, error } = useFetch(getDashboard);

  if (loading) return <Loader />;
  if (error) return <p className="text-red-600">{error}</p>;

  const cards = [
    {title: "Total revenue (delivered)", value: formatPrice(data.totalRevenue) },
    {title: "Total orders", value: data.totalOrders },
    {title: "Total customers", value: data.totalCustomers },
    {title: "Pending orders", value: data.pendingOrders },
  ];
  const biggest = Math.max(1, ...data.ordersPerMonth.map((m) => m.count));

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {cards.map((c) => (
          <div key={c.title} className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-slate-500">{c.title}</p>
            <p className="text-2xl font-bold text-slate-800">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="font-semibold text-slate-800 mb-2">Low stock products</h2>
          {data.lowStockProducts.length === 0 && <p className="text-slate-500 text-sm">No low stock products</p>}
          {data.lowStockProducts.map((p) => (
            <div key={p._id} className="flex justify-between border-t py-2 text-sm">
              <span>{p.name}</span>
              <span className={p.stock === 0 ? "text-red-600 font-medium" : "text-orange-600 font-medium"}>{p.stock} left</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="font-semibold text-slate-800 mb-2">Top 5 selling products</h2>
          {data.topProducts.length === 0 && <p className="text-slate-500 text-sm">No sales yet</p>}
          {data.topProducts.map((p) => (
            <div key={p._id} className="flex justify-between border-t py-2 text-sm">
              <span>{p.name}</span>
              <span className="text-indigo-700 font-medium">{p.totalSold} sold</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="font-semibold text-slate-800 mb-3">Orders per month</h2>
        {data.ordersPerMonth.map((m) => (
          <div key={m._id} className="flex items-center gap-2 mb-1 text-sm">
            <span className="w-20">{m._id}</span>
            <div className="bg-indigo-500 h-4 rounded" style={{ width: (m.count / biggest) * 70 + "%" }}></div>
            <span>{m.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
