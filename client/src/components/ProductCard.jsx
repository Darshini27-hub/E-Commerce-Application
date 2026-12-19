import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/helpers";
import getError from "../utils/getError";
import Button from "./Button";

const ProductCard = ({ product }) => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleAdd = async () => {
    if (!user) {
      toast("Please login to add items to the cart");
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    if (user.role === "admin") {
      toast("Admin cannot use the cart");
      return;
    }
    try {
      const message = await addItem(product._id, 1);
      toast.success(message);
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const outOfStock = product.stock === 0;

  return (
    <div className="bg-white rounded-lg shadow flex flex-col h-full">
      <Link to={"/products/" + product._id}>
        <img src={product.images[0]} alt={product.name} className="w-full h-44 object-cover rounded-t-lg" />
      </Link>
      <div className="p-3 flex flex-col flex-1">
        <Link to={"/products/" + product._id} className="font-medium text-slate-800 hover:text-indigo-600">
          {product.name}
        </Link>
        <p className="text-xs text-slate-500">{product.brand}</p>
        <p className="text-xs text-slate-600 mt-1">
          {product.ratingCount > 0 ? "★ " + product.ratingAvg + " (" + product.ratingCount + ")" : "No reviews yet"}
        </p>
        <p className="mt-1">
          <span className="font-semibold">{formatPrice(product.price)}</span>{" "}
          {product.mrp > product.price && <span className="text-xs text-slate-400 line-through">{formatPrice(product.mrp)}</span>}
        </p>
        <p className="text-xs mt-1 mb-2">
          {outOfStock ? <span className="text-red-600 font-medium">Out of stock</span> : <span className="text-emerald-700 font-medium">In stock</span>}
        </p>
        <Button className="mt-auto" disabled={outOfStock} onClick={handleAdd}>
          Add to cart
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
