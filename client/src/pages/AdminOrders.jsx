import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { getAllOrders } from "../services/orderService";
import Table from "../components/Table";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import { formatPrice, formatDate } from "../utils/helpers";

const AdminOrders = () => {
  const [filters, setFilters] = useState({ status: "", from: "", to: "", search: "" });
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 500);

  const { data, loading, error } = useFetch(getAllOrders, {
    status: filters.status,
    from: filters.from,
    to: filters.to,
    search: debouncedSearch,
    page,
    limit: 10,
  });
  const orders = data ? data.orders : [];

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const inputClass = "border border-slate-300 rounded px-3 py-2 text-sm bg-white";

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Orders</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <input className={inputClass} name="search" placeholder="Search order number" value={filters.search} onChange={handleChange} />
        <select className={inputClass} name="status" value={filters.status} onChange={handleChange}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input className={inputClass} type="date" name="from" value={filters.from} onChange={handleChange} />
        <input className={inputClass} type="date" name="to" value={filters.to} onChange={handleChange} />
      </div>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <Table headings={["Order number", "Customer", "Date", "Total", "Payment", "Status"]} isEmpty={orders.length === 0} emptyText="No orders found">
          {orders.map((o) => (
            <tr key={o._id} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link to={"/admin/orders/" + o._id} className="text-indigo-600 font-medium">{o.orderNumber}</Link>
              </td>
              <td className="px-4 py-3">{o.user ? o.user.name : "-"}</td>
              <td className="px-4 py-3">{formatDate(o.createdAt)}</td>
              <td className="px-4 py-3">{formatPrice(o.grandTotal)}</td>
              <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
              <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
            </tr>
          ))}
        </Table>
      )}

      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
};

export default AdminOrders;
