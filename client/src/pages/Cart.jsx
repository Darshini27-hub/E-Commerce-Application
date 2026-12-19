import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import Button from "../components/Button";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { formatPrice } from "../utils/helpers";

const Cart = () => {
  const { cart, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const [removeId, setRemoveId] = useState(null);

  const handleQuantity = async (productId, quantity) => {
    try {
      await updateItem(productId, Number(quantity));
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const handleRemove = async () => {
    try {
      await removeItem(removeId);
      toast.success("Item removed");
    } catch (error) {
      toast.error(getError(error));
    }
    setRemoveId(null);
  };

  if (cart.items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-10 text-center">
        <h1 className="text-xl font-bold text-slate-800 mb-2">Your cart is empty</h1>
        <Link to="/products" className="inline-block bg-indigo-600 text-white rounded px-4 py-2 text-sm">
          Browse products
        </Link>
      </div>
    );
  }

  const qtyOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">My Cart</h1>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          {cart.items.map((item) => (
            <div key={item.product._id} className="bg-white rounded-lg shadow p-3 flex gap-3">
              <img src={item.product.image} alt="" className="w-20 h-20 object-cover rounded" />
              <div className="flex-1">
                <Link to={"/products/" + item.product._id} className="font-medium text-slate-800 hover:text-indigo-600">
                  {item.product.name}
                </Link>
                <p className="text-sm">{formatPrice(item.product.price)}</p>
                {item.warning && <p className="text-sm text-red-600 mt-1">⚠ {item.warning}</p>}
              </div>
              <div className="text-right">
                <select
                  className="border border-slate-300 rounded px-2 py-1 text-sm bg-white"
                  value={item.quantity}
                  onChange={(e) => handleQuantity(item.product._id, e.target.value)}
                >
                  {qtyOptions.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <p className="font-semibold my-1">{formatPrice(item.lineTotal)}</p>
                <button className="text-sm text-red-600" onClick={() => setRemoveId(item.product._id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-2">Summary</h2>
            <div className="flex justify-between">
              <span>Items ({cart.itemCount})</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Tax and shipping are added at checkout.</p>
            {cart.hasProblems && (
              <p className="bg-yellow-50 text-yellow-800 text-sm rounded p-2 mt-3">Please fix the items with warnings before checkout.</p>
            )}
            <Button className="w-full mt-4" disabled={cart.hasProblems} onClick={() => navigate("/checkout")}>
              Proceed to checkout
            </Button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={removeId !== null}
        title="Remove item"
        message="Remove this item from your cart?"
        confirmText="Remove"
        onConfirm={handleRemove}
        onClose={() => setRemoveId(null)}
      />
    </div>
  );
};

export default Cart;
