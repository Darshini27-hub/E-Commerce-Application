import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const Home = () => {
  const featured = useFetch(getProducts, { featured: "true", limit: 4 });
  const newest = useFetch(getProducts, { sort: "newest", limit: 8 });
  const categories = useFetch(getCategories);

  return (
    <div>
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg p-8 mb-6 text-center">
        <h1 className="text-3xl font-bold mb-2">Welcome to ShopEase</h1>
        <p className="mb-4 text-indigo-100">Electronics, fashion, books and more at simple prices.</p>
        <Link to="/products" className="inline-block bg-white text-indigo-700 font-medium rounded px-5 py-2">
          Shop now
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.data &&
          categories.data.categories.map((c) => (
            <Link key={c._id} to={"/products?category=" + c._id} className="border border-slate-300 bg-white rounded-full px-4 py-1 text-sm hover:border-indigo-500">
              {c.name}
            </Link>
          ))}
      </div>

      <h2 className="text-xl font-bold text-slate-800 mb-3">Featured products</h2>
      {featured.loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {featured.data && featured.data.products.length === 0 && <p className="text-slate-500">No featured products yet.</p>}
          {featured.data && featured.data.products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      <h2 className="text-xl font-bold text-slate-800 mb-3">New arrivals</h2>
      {newest.loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {newest.data && newest.data.products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
};

export default Home;
