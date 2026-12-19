import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import { getOrder, updateOrderStatus, markOrderPaid, cancelOrder } from "../services/orderService";
import Loader from "../components/Loader";
import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { formatPrice, formatDate } from "../utils/helpers";

const nextStep = { pending: "confirmed", confirmed: "shipped", shipped: "delivered" };

const AdminOrderDetail = () => {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(getOrder, id);
  const [tracking, setTracking] = useState("");
  const [working, setWorking] = useState(false);
  const [showCancel, setShowCancel] = useState(false);

  if (loading) return <Loader />;
  if (error) return <p className="text-red-600">{error}</p>;

  const order = data.order;
  const next = nextStep[order.status];

  const handleNext = async () => {
    setWorking(true);
    try {
      await updateOrderStatus(order._id, { status: next, trackingNumber: tracking });
      toast.success("Status changed to " + next);
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setWorking(false);
  };

  const handlePaid = async () => {
    setWorking(true);
    try {
      await markOrderPaid(order._id);
      toast.success("Marked as paid");
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setWorking(false);
  };

  const handleCancel = async () => {
    setWorking(true);
    try {
      await cancelOrder(order._id, "Cancelled by admin");
      toast.success("Order cancelled");
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setWorking(false);
    setShowCancel(false);
  };

  return (
    <div>
      <Link to="/admin/orders" className="text-indigo-600 text-sm">← Back to orders</Link>

      <div className="flex items-center justify-between my-3">
        <h1 className="text-2xl font-bold text-slate-800">Order {order.orderNumber}</h1>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Items</h2>
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center gap-3 mb-3">
                <img src={item.image} alt="" className="w-12 h-12 object-cover rounded" />
                <div className="flex-1">
                  <p>{item.name}</p>
                  <p className="text-xs text-slate-500">{formatPrice(item.price)} x {item.quantity}</p>
                </div>
                <p>{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Status history</h2>
            {order.statusHistory.map((h) => (
              <div key={h._id} className="flex items-center justify-between border-l-4 border-indigo-300 pl-3 mb-3">
                <div>
                  <StatusBadge status={h.status} />
                  <span className="text-sm text-slate-600 ml-2">{h.note}</span>
                </div>
                <span className="text-xs text-slate-400">{formatDate(h.changedAt)}</span>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Actions</h2>
            {order.status === "delivered" || order.status === "cancelled" ? (
              <p className="text-slate-500 text-sm">This order is final. The status cannot be changed.</p>
            ) : (
              <div>
                {order.status === "confirmed" && (
                  <input
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm mb-3"
                    placeholder="Tracking number (optional)"
                    value={tracking}
                    onChange={(e) => setTracking(e.target.value)}
                  />
                )}
                <div className="flex gap-2 flex-wrap">
                  <Button disabled={working} onClick={handleNext}>Mark as {next}</Button>
                  {(order.status === "pending" || order.status === "confirmed") && (
                    <Button color="red" onClick={() => setShowCancel(true)}>Cancel order</Button>
                  )}
                </div>
              </div>
            )}

            {order.status === "delivered" && order.paymentMethod === "cod" && order.paymentStatus === "pending" && (
              <Button color="green" className="mt-3" disabled={working} onClick={handlePaid}>
                Mark COD payment as received
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow p-4 text-sm">
            <h2 className="font-semibold text-slate-800 mb-2">Customer</h2>
            <p>{order.user.name}</p>
            <p className="text-slate-500">{order.user.email}</p>
            <h3 className="font-semibold text-slate-800 mt-3 mb-1">Shipping address</h3>
            <p>{order.shippingAddress.fullName}, {order.shippingAddress.phone}</p>
            <p>{order.shippingAddress.line1}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4 text-sm space-y-1">
            <h2 className="font-semibold text-slate-800 mb-2">Payment</h2>
            <p>
              {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online (mock)"} <StatusBadge status={order.paymentStatus} />
            </p>
            <hr className="my-2" />
            <div className="flex justify-between"><span>Items total</span><span>{formatPrice(order.itemsTotal)}</span></div>
            <div className="flex justify-between"><span>Discount {order.couponCode && "(" + order.couponCode + ")"}</span><span>- {formatPrice(order.discount)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingFee)}</span></div>
            <hr className="my-2" />
            <div className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(order.grandTotal)}</span></div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={showCancel}
        title="Cancel order"
        message="Cancel this order? The stock will be restored."
        confirmText="Cancel order"
        disabled={working}
        onConfirm={handleCancel}
        onClose={() => setShowCancel(false)}
      />
    </div>
  );
};

export default AdminOrderDetail;
