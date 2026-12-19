import { useState, useEffect } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getCategories } from "../services/categoryService";

const StoreLayout = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/products?search=" + encodeURIComponent(search.trim()));
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const linkClass = "block px-2 py-1 hover:text-indigo-300";

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-indigo-400">
            ShopEase
          </Link>
          <button className="md:hidden border border-slate-600 rounded px-2 py-1" onClick={() => setMenuOpen(!menuOpen)}>
            Menu
          </button>
        </div>

        <div className={(menuOpen ? "block" : "hidden") + " md:block border-t border-slate-700"}>
          <div className="max-w-6xl mx-auto px-4 py-2 md:flex md:items-center md:justify-between gap-4 text-sm">
            <div className="md:flex md:items-center md:gap-2 flex-wrap">
              <Link to="/products" className={linkClass} onClick={() => setMenuOpen(false)}>
                All products
              </Link>
              {categories.slice(0, 5).map((c) => (
                <Link key={c._id} to={"/products?category=" + c._id} className={linkClass} onClick={() => setMenuOpen(false)}>
                  {c.name}
                </Link>
              ))}
            </div>

            <form onSubmit={handleSearch} className="flex gap-2 my-2 md:my-0">
              <input
                className="rounded px-3 py-1 text-slate-900 text-sm w-full md:w-52"
                placeholder="Search products"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="bg-indigo-600 hover:bg-indigo-700 rounded px-3 py-1">Search</button>
            </form>

            <div className="md:flex md:items-center md:gap-2">
              {(!user || user.role === "customer") && (
                <Link to="/cart" className={linkClass} onClick={() => setMenuOpen(false)}>
                  Cart <span className="bg-yellow-400 text-slate-900 rounded-full px-2 text-xs font-bold">{user ? cart.itemCount : 0}</span>
                </Link>
              )}
              {!user && (
                <>
                  <Link to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>Login</Link>
                  <Link to="/register" className={linkClass} onClick={() => setMenuOpen(false)}>Register</Link>
                </>
              )}
              {user && user.role === "customer" && (
                <>
                  <Link to="/dashboard" className={linkClass} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                  <Link to="/orders" className={linkClass} onClick={() => setMenuOpen(false)}>My orders</Link>
                </>
              )}
              {user && user.role === "admin" && (
                <Link to="/admin/dashboard" className={linkClass} onClick={() => setMenuOpen(false)}>Admin panel</Link>
              )}
              {user && (
                <>
                  <Link to="/profile" className={linkClass} onClick={() => setMenuOpen(false)}>{user.name}</Link>
                  <button onClick={handleLogout} className="border border-slate-500 rounded px-3 py-1 hover:bg-slate-700">
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-400 text-center text-sm py-3">ShopEase - practice project</footer>
    </div>
  );
};

export default StoreLayout;
