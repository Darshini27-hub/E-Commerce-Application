import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getMyOrders } from "../services/orderService";
import Table from "../components/Table";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import { formatPrice, formatDate } from "../utils/helpers";

const MyOrders = () => {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch(getMyOrders, { status, page, limit: 10 });
  const orders = data ? data.orders : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">My Orders</h1>
        <select
          className="border border-slate-300 rounded px-3 py-2 text-sm bg-white"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <Table headings={["Order number", "Date", "Items", "Total", "Status"]} isEmpty={orders.length === 0} emptyText="You have no orders yet">
          {orders.map((order) => (
            <tr key={order._id} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link to={"/orders/" + order._id} className="text-indigo-600 font-medium">{order.orderNumber}</Link>
              </td>
              <td className="px-4 py-3">{formatDate(order.createdAt)}</td>
              <td className="px-4 py-3">{order.items.length}</td>
              <td className="px-4 py-3">{formatPrice(order.grandTotal)}</td>
              <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
            </tr>
          ))}
        </Table>
      )}

      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
};

export default MyOrders;
