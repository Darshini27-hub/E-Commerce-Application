import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    {to: "/admin/dashboard", text: "Dashboard"},
    {to: "/admin/products", text: "Products"},
    {to: "/admin/categories", text: "Categories"},
    {to: "/admin/orders", text: "Orders"},
    {to: "/admin/users", text: "Customers"},
    {to: "/admin/coupons", text: "Coupons"},
    {to: "/", text: "View shop"},
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    "block px-3 py-2 rounded text-sm " + (isActive ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800");

  return (
    <div className="md:flex min-h-screen">
      <div className="bg-slate-900 text-white p-4 md:w-56 md:shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-indigo-400">ShopEase Admin</h1>
          <button className="md:hidden border border-slate-600 rounded px-2 py-1 text-sm" onClick={() => setOpen(!open)}>
            Menu
          </button>
        </div>
        <div className={(open ? "block" : "hidden") + " md:block mt-4"}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass} onClick={() => setOpen(false)}>
              {link.text}
            </NavLink>
          ))}
          <hr className="border-slate-700 my-3" />
          <p className="text-sm text-slate-400 mb-2">{user.name}</p>
          <button onClick={handleLogout} className="border border-slate-500 rounded px-3 py-1 text-sm hover:bg-slate-700">
            Logout
          </button>
        </div>
      </div>
      <div className="flex-1 p-4 md:p-6 min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
