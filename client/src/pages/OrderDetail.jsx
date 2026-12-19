import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import { getOrder, cancelOrder } from "../services/orderService";
import Loader from "../components/Loader";
import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { formatPrice, formatDate } from "../utils/helpers";

const OrderDetail = () => {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(getOrder, id);
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  if (loading) return <Loader />;
  if (error) return <p className="text-red-600">{error}</p>;

  const order = data.order;
  const canCancel = order.status === "pending" || order.status === "confirmed";

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelOrder(order._id, reason);
      toast.success("Order cancelled");
      setShowCancel(false);
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setCancelling(false);
  };

  return (
    <div>
      <Link to="/orders" className="text-indigo-600 text-sm">← Back to my orders</Link>

      <div className="flex flex-wrap items-center justify-between gap-2 my-3">
        <h1 className="text-2xl font-bold text-slate-800">Order {order.orderNumber}</h1>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          {canCancel && <Button color="red" onClick={() => setShowCancel(true)}>Cancel order</Button>}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Items</h2>
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center gap-3 mb-3">
                <img src={item.image} alt="" className="w-14 h-14 object-cover rounded" />
                <div className="flex-1">
                  <p>{item.name}</p>
                  <p className="text-xs text-slate-500">{formatPrice(item.price)} x {item.quantity}</p>
                </div>
                <p>{formatPrice(item.price * item.quantity)}</p>
                {order.status === "delivered" && (
                  <Link to={"/products/" + item.product} className="text-sm text-indigo-600 underline">Review</Link>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Status timeline</h2>
            {order.statusHistory.map((h) => (
              <div key={h._id} className="flex items-center justify-between border-l-4 border-indigo-300 pl-3 mb-3">
                <div>
                  <StatusBadge status={h.status} />
                  <span className="text-sm text-slate-600 ml-2">{h.note}</span>
                </div>
                <span className="text-xs text-slate-400">{formatDate(h.changedAt)}</span>
              </div>
            ))}
            {order.trackingNumber && <p className="text-sm mt-2">Tracking number: <b>{order.trackingNumber}</b></p>}
            {order.cancelReason && <p className="text-sm mt-2">Cancel reason: {order.cancelReason}</p>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow p-4 text-sm">
            <h2 className="font-semibold text-slate-800 mb-2">Shipping address</h2>
            <p>{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.line1}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4 text-sm space-y-1">
            <h2 className="font-semibold text-slate-800 mb-2">Payment</h2>
            <p>
              {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online (mock)"} <StatusBadge status={order.paymentStatus} />
            </p>
            <hr className="my-2" />
            <div className="flex justify-between"><span>Items total</span><span>{formatPrice(order.itemsTotal)}</span></div>
            <div className="flex justify-between"><span>Discount {order.couponCode && "(" + order.couponCode + ")"}</span><span>- {formatPrice(order.discount)}</span></div>
            <div className="flex justify-between"><span>Tax ({order.taxRate * 100}%)</span><span>{formatPrice(order.tax)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingFee)}</span></div>
            <hr className="my-2" />
            <div className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(order.grandTotal)}</span></div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={showCancel}
        title="Cancel order"
        message="Do you want to cancel this order? The items will go back to stock."
        confirmText="Cancel order"
        disabled={cancelling}
        onConfirm={handleCancel}
        onClose={() => setShowCancel(false)}
      >
        <input
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          placeholder="Reason (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </ConfirmModal>
    </div>
  );
};

export default OrderDetail;
