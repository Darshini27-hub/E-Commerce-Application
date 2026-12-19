import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { placeOrder } from "../services/orderService";
import { validateCoupon, getAvailableCoupons } from "../services/couponService";
import useFetch from "../hooks/useFetch";
import Input from "../components/Input";
import Button from "../components/Button";
import getError from "../utils/getError";
import { formatPrice, getFieldErrors } from "../utils/helpers";

const Checkout = () => {
  const {user} = useAuth();
  const {cart, loadCart} = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user.name,
    phone: user.phone || "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [simulateFail, setSimulateFail] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, totals }
  const [couponLoading, setCouponLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const available = useFetch(getAvailableCoupons); 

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

  const totals = appliedCoupon ? appliedCoupon.totals : cart.totals;

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const applyCoupon = async (codeToUse) => {
    const code = codeToUse || couponCode;
    if (!code.trim()) {
      toast.error("Enter a coupon code");
      return;
    }
    setCouponCode(code);
    setCouponLoading(true);
    try {
      const data = await validateCoupon(code);
      setAppliedCoupon(data);
      toast.success("Coupon applied");
    } catch (error) {
      setAppliedCoupon(null);
      toast.error(getError(error));
    }
    setCouponLoading(false);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
  };

  const validate = () => {
    const newErrors = {};
    if (!address.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!/^[6-9]\d{9}$/.test(address.phone)) newErrors.phone = "Enter a valid 10 digit mobile number";
    if (!address.line1.trim()) newErrors.line1 = "Address is required";
    if (!address.city.trim()) newErrors.city = "City is required";
    if (!address.state.trim()) newErrors.state = "State is required";
    if (!/^\d{6}$/.test(address.pincode)) newErrors.pincode = "Pincode must be 6 digits";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setPlacing(true);
    try {
      const data = await placeOrder({
        shippingAddress: address,
        paymentMethod,
        couponCode: appliedCoupon ? appliedCoupon.code : "",
        simulatePaymentFailure: paymentMethod === "mock_online" && simulateFail,
      });
      toast.success("Order placed successfully");
      await loadCart();
      navigate("/orders/" + data.order._id);
    } catch (error) {
      const serverErrors = getFieldErrors(error);
      const fixed = {};
      Object.keys(serverErrors).forEach((key) => {
        fixed[key.replace("shippingAddress.", "")] = serverErrors[key];
      });
      setErrors(fixed);
      toast.error(getError(error));
      loadCart(); 
      setPlacing(false);
    }
  };

  return (
    <form onSubmit={handlePlaceOrder}>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Checkout</h1>
      <div className="grid lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Shipping address</h2>
            <Input label="Full name" name="fullName" value={address.fullName} onChange={handleChange} error={errors.fullName} />
            <Input label="Phone" name="phone" value={address.phone} onChange={handleChange} error={errors.phone} />
            <Input label="Address line" name="line1" value={address.line1} onChange={handleChange} error={errors.line1} />
            <div className="grid grid-cols-3 gap-2">
              <Input label="City" name="city" value={address.city} onChange={handleChange} error={errors.city} />
              <Input label="State" name="state" value={address.state} onChange={handleChange} error={errors.state} />
              <Input label="Pincode" name="pincode" value={address.pincode} onChange={handleChange} error={errors.pincode} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Payment method</h2>
            <label className="flex items-center gap-2 mb-2">
              <input type="radio" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
              Cash on Delivery
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={paymentMethod === "mock_online"} onChange={() => setPaymentMethod("mock_online")} />
              Online payment (no real money)
            </label>
            {paymentMethod === "mock_online" && (
              <label className="flex items-center gap-2 text-sm text-slate-600 mt-2 ml-6">
                <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} />
                Simulate a failed payment
              </label>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold text-slate-800 mb-3">Order summary</h2>
            {cart.items.map((item) => (
              <div key={item.product._id} className="flex justify-between text-sm mb-1">
                <span>{item.product.name} x {item.quantity}</span>
                <span>{formatPrice(item.lineTotal)}</span>
              </div>
            ))}
            <hr className="my-3" />

            {!appliedCoupon && available.data && available.data.coupons.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-medium text-slate-700 mb-2">Available coupons</p>
                {available.data.coupons.map((c) => {
                  const lowCart = cart.subtotal < c.minOrderValue;
                  return (
                    <div key={c._id} className="border border-dashed border-indigo-300 rounded p-2 mb-2 flex items-center justify-between gap-2">
                      <div className="text-sm">
                        <p className="font-semibold text-indigo-700">{c.code}</p>
                        <p className="text-slate-600">
                          {c.discountType === "percentage"
                            ? c.value + "% off" + (c.maxDiscount ? " up to " + formatPrice(c.maxDiscount) : "")
                            : formatPrice(c.value) + " off"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {c.minOrderValue > 0 ? "Minimum order " + formatPrice(c.minOrderValue) : "No minimum order"}
                        </p>
                        {lowCart && <p className="text-xs text-orange-600">Add {formatPrice(c.minOrderValue - cart.subtotal)} more to use this</p>}
                      </div>
                      <Button color="outline" disabled={couponLoading || lowCart} onClick={() => applyCoupon(c.code)}>
                        Apply
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2 mb-2">
              <input
                className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm disabled:bg-slate-100"
                placeholder="Coupon code"
                value={couponCode}
                disabled={appliedCoupon !== null}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              {appliedCoupon ? (
                <Button color="red" onClick={removeCoupon}>Remove</Button>
              ) : (
                <Button color="outline" disabled={couponLoading} onClick={() => applyCoupon()}>
                  {couponLoading ? "Checking..." : "Apply"}
                </Button>
              )}
            </div>
            {appliedCoupon && <p className="text-emerald-700 text-sm mb-2">Coupon {appliedCoupon.code} applied</p>}

            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span>Items total</span><span>{formatPrice(totals.itemsTotal)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>Discount</span><span>- {formatPrice(totals.discount)}</span></div>
              <div className="flex justify-between"><span>Tax (5%)</span><span>{formatPrice(totals.tax)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{totals.shippingFee === 0 ? "Free" : formatPrice(totals.shippingFee)}</span></div>
            </div>
            <hr className="my-3" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>{formatPrice(totals.grandTotal)}</span>
            </div>

            <Button type="submit" color="green" className="w-full mt-4" disabled={placing || cart.hasProblems}>
              {placing ? "Placing order..." : "Place order"}
            </Button>
            {cart.hasProblems && (
              <p className="text-red-600 text-sm mt-2">
                Some cart items have problems. <Link to="/cart" className="underline">Go to cart</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};

export default Checkout;
