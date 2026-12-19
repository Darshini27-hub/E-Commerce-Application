import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import useFetch from "../hooks/useFetch";
import { getProduct } from "../services/productService";
import { getReviews, canReview, addReview, updateReview, deleteReview } from "../services/reviewService";
import Loader from "../components/Loader";
import Button from "../components/Button";
import Pagination from "../components/Pagination";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { formatPrice, formatDate } from "../utils/helpers";

const ProductDetail = () => {
  const {id} = useParams();
  const {user} = useAuth();
  const {addItem} = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState("");
  const [reviewPage, setReviewPage] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reviewAccess, setReviewAccess] = useState({ canReview: false, reason: "" });

  const product = useFetch(getProduct, id);
  const reviews = useFetch(getReviews, { id, page: reviewPage });

  const loadReviewAccess = async () => {
    if (user && user.role === "customer") {
      try {
        setReviewAccess(await canReview(id));
      } catch (error) {
        setReviewAccess({ canReview: false, reason: "" });
      }
    }
  };

  useEffect(() => {
    loadReviewAccess();
  }, [id, user]);

  useEffect(() => {
    if (product.data) setMainImage(product.data.product.images[0]);
  }, [product.data]);

  if (product.loading) return <Loader />;
  if (product.error) return <p className="text-red-600">{product.error}</p>;

  const p = product.data.product;

  const handleAdd = async () => {
    if (!user) {
      toast("Please login to add items to the cart");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    if (user.role === "admin") {
      toast("Admin cannot use the cart");
      return;
    }
    try {
      const message = await addItem(p._id, Number(quantity));
      toast.success(message);
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateReview(editingId, { rating: Number(rating), comment });
        toast.success("Review updated");
      } else {
        await addReview(id, { rating: Number(rating), comment });
        toast.success("Review added");
      }
      setEditingId(null);
      setComment("");
      setRating(5);
      product.reload();
      reviews.reload();
      loadReviewAccess();
    } catch (error) {
      toast.error(getError(error));
    }
    setSaving(false);
  };

  const startEdit = (review) => {
    setEditingId(review._id);
    setRating(review.rating);
    setComment(review.comment);
  };

  const handleDelete = async () => {
    try {
      await deleteReview(deleteTarget);
      toast.success("Review deleted");
      product.reload();
      reviews.reload();
      loadReviewAccess();
    } catch (error) {
      toast.error(getError(error));
    }
    setDeleteTarget(null);
  };

  const qtyOptions = [];
  for (let i = 1; i <= Math.min(p.stock, 10); i++) qtyOptions.push(i);

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-6 bg-white rounded-lg shadow p-4">
        <div>
          <img src={mainImage} alt={p.name} className="w-full rounded mb-2" />
          <div className="flex gap-2">
            {p.images.map((url) => (
              <img
                key={url}
                src={url}
                alt=""
                onClick={() => setMainImage(url)}
                className={"w-16 h-16 object-cover rounded border-2 cursor-pointer " + (url === mainImage ? "border-indigo-600" : "border-transparent")}
              />
            ))}
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">{p.name}</h1>
          <p className="text-sm text-slate-500">{p.brand} | {p.category.name}</p>
          <p className="my-2 text-sm">{p.ratingCount > 0 ? "★ " + p.ratingAvg + " (" + p.ratingCount + " ratings)" : "No reviews yet"}</p>
          <p className="text-2xl font-semibold">
            {formatPrice(p.price)}{" "}
            {p.mrp > p.price && <span className="text-base text-slate-400 line-through">{formatPrice(p.mrp)}</span>}
          </p>
          <p className="my-3 text-slate-700">{p.description}</p>
          <p className="mb-3 text-sm font-medium">
            {p.stock === 0 && <span className="text-red-600">Out of stock</span>}
            {p.stock > 0 && p.stock <= 5 && <span className="text-orange-600">Only {p.stock} left</span>}
            {p.stock > 5 && <span className="text-emerald-700">In stock</span>}
          </p>

          {p.stock > 0 && (
            <div className="flex gap-2 items-center">
              <select className="border border-slate-300 rounded px-3 py-2 bg-white" value={quantity} onChange={(e) => setQuantity(e.target.value)}>
                {qtyOptions.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <Button onClick={handleAdd}>Add to cart</Button>
            </div>
          )}
        </div>
      </div>

      {/* reviews */}
      <h2 className="text-xl font-bold text-slate-800 mt-8 mb-3">Reviews</h2>
      {reviews.loading && <Loader />}
      {reviews.data && reviews.data.reviews.length === 0 && <p className="text-slate-500">No reviews yet.</p>}
      {reviews.data &&
        reviews.data.reviews.map((r) => (
          <div key={r._id} className="bg-white rounded-lg shadow p-3 mb-2">
            <p>
              <span className="font-medium">{r.user.name}</span> <span className="text-yellow-500">{"★".repeat(r.rating)}</span>
            </p>
            <p className="text-slate-700">{r.comment}</p>
            <p className="text-xs text-slate-400">{formatDate(r.createdAt)}</p>
            {user && (user.role === "admin" || user._id === r.user._id) && (
              <div className="flex gap-2 mt-2">
                {user._id === r.user._id && (
                  <Button color="gray" onClick={() => startEdit(r)}>Edit</Button>
                )}
                <Button color="red" onClick={() => setDeleteTarget(r._id)}>Delete</Button>
              </div>
            )}
          </div>
        ))}
      {reviews.data && <Pagination page={reviews.data.page} pages={reviews.data.pages} onChange={setReviewPage} />}

      {user && user.role === "customer" && (reviewAccess.canReview || editingId) && (
        <form onSubmit={handleReviewSubmit} className="bg-white rounded-lg shadow p-4 mt-4">
          <h3 className="font-semibold mb-2">{editingId ? "Edit your review" : "Write a review"}</h3>
          <select className="border border-slate-300 rounded px-3 py-2 bg-white mb-2" value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>
            ))}
          </select>
          <textarea
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm mb-2"
            rows="3"
            maxLength="500"
            placeholder="Write your comment (max 500 characters)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{editingId ? "Update review" : "Submit review"}</Button>
            {editingId && (
              <Button color="gray" onClick={() => { setEditingId(null); setComment(""); setRating(5); }}>Cancel</Button>
            )}
          </div>
        </form>
      )}
      {user && user.role === "customer" && !reviewAccess.canReview && !editingId && reviewAccess.reason && (
        <p className="text-sm text-slate-500 mt-3">{reviewAccess.reason}</p>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete review"
        message="Are you sure you want to delete this review?"
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ProductDetail;
