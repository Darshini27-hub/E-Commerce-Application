import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { getProducts, updateProductStatus, updateStock } from "../services/productService";
import { getCategories } from "../services/categoryService";
import Table from "../components/Table";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import Select from "../components/Select";
import Modal from "../components/Modal";
import ConfirmModal from "../components/ConfirmModal";
import Button from "../components/Button";
import getError from "../utils/getError";
import { formatPrice, LOW_STOCK } from "../utils/helpers";

const AdminProducts = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 500);

  const categories = useFetch(getCategories);
  const { data, loading, error, reload } = useFetch(getProducts, {
    search: debouncedSearch,
    category,
    page,
    limit: 10,
    includeInactive: "true",
  });
  const products = data ? data.products : [];

  const [target, setTarget] = useState(null); 
  const [saving, setSaving] = useState(false);
  const [stockProduct, setStockProduct] = useState(null);
  const [stockMode, setStockMode] = useState("set");
  const [stockValue, setStockValue] = useState("");
  const [stockReason, setStockReason] = useState("");

  const handleStatus = async () => {
    setSaving(true);
    try {
      await updateProductStatus(target._id, !target.isActive);
      toast.success("Product updated");
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setSaving(false);
    setTarget(null);
  };

  const handleStock = async () => {
    if (stockValue === "" || !Number.isInteger(Number(stockValue))) {
      toast.error("Enter a whole number");
      return;
    }
    const body = stockMode === "set" ? { stock: Number(stockValue) } : { adjust: Number(stockValue) };
    body.reason = stockReason;

    setSaving(true);
    try {
      await updateStock(stockProduct._id, body);
      toast.success("Stock updated");
      setStockProduct(null);
      setStockValue("");
      setStockReason("");
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setSaving(false);
  };

  const categoryOptions = categories.data ? categories.data.categories.map((c) => ({ value: c._id, label: c.name })) : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Products</h1>
        <Link to="/admin/products/new" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-4 py-2 text-sm font-medium">
          + Add Product
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 max-w-xl">
        <input
          className="border border-slate-300 rounded px-3 py-2 text-sm mb-3"
          placeholder="Search by name"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select
          name="category"
          value={category}
          placeholder="All categories"
          options={categoryOptions}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <Table headings={["Image", "Name", "Category", "Price", "Stock", "Status", "Actions"]} isEmpty={products.length === 0} emptyText="No products found">
          {products.map((p) => (
            <tr key={p._id} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3"><img src={p.images[0]} alt="" className="w-10 h-10 object-cover rounded" /></td>
              <td className="px-4 py-3">{p.name}</td>
              <td className="px-4 py-3">{p.category ? p.category.name : "-"}</td>
              <td className="px-4 py-3">{formatPrice(p.price)}</td>
              <td className="px-4 py-3">
                {p.stock}{" "}
                {p.stock <= LOW_STOCK && <span className="bg-orange-100 text-orange-800 text-xs rounded-full px-2 py-0.5 ml-1">Low stock</span>}
              </td>
              <td className="px-4 py-3">
                {p.isActive ? <span className="text-emerald-700 font-medium">Active</span> : <span className="text-red-600 font-medium">Inactive</span>}
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2 flex-wrap">
                  <Link to={"/admin/products/" + p._id} className="bg-slate-200 hover:bg-slate-300 rounded px-3 py-2 text-sm">Edit</Link>
                  <Button color="gray" onClick={() => setStockProduct(p)}>Stock</Button>
                  <Button color={p.isActive ? "red" : "green"} onClick={() => setTarget(p)}>
                    {p.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <ConfirmModal
        open={target !== null}
        title={target && target.isActive ? "Deactivate product" : "Activate product"}
        message={target ? (target.isActive ? "Deactivate " + target.name + "? Customers will not see it." : "Activate " + target.name + "?") : ""}
        color={target && target.isActive ? "red" : "green"}
        disabled={saving}
        onConfirm={handleStatus}
        onClose={() => setTarget(null)}
      />

      <Modal open={stockProduct !== null} title={stockProduct ? "Stock: " + stockProduct.name : ""} onClose={() => setStockProduct(null)}>
        {stockProduct && <p className="mb-3">Current stock: <b>{stockProduct.stock}</b></p>}
        <select className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white mb-3" value={stockMode} onChange={(e) => setStockMode(e.target.value)}>
          <option value="set">Set stock to this number</option>
          <option value="adjust">Add or remove (use - to remove, example -3)</option>
        </select>
        <input className="w-full border border-slate-300 rounded px-3 py-2 text-sm mb-3" type="number" placeholder="Number" value={stockValue} onChange={(e) => setStockValue(e.target.value)} />
        <input className="w-full border border-slate-300 rounded px-3 py-2 text-sm mb-4" placeholder="Reason (example: new stock arrived)" value={stockReason} onChange={(e) => setStockReason(e.target.value)} />
        <div className="flex justify-end gap-2">
          <Button color="gray" onClick={() => setStockProduct(null)}>Close</Button>
          <Button disabled={saving} onClick={handleStock}>Save</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminProducts;
