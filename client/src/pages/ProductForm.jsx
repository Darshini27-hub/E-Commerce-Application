import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getProduct, createProduct, updateProduct } from "../services/productService";
import { getCategories } from "../services/categoryService";
import Input from "../components/Input";
import Select from "../components/Select";
import Button from "../components/Button";
import Loader from "../components/Loader";
import getError from "../utils/getError";
import { getFieldErrors } from "../utils/helpers";

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = id !== "new";
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "", sku: "", description: "", price: "", mrp: "", category: "", brand: "", stock: "0", imagesText: "", isFeatured: false,
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const catData = await getCategories();
        setCategories(catData.categories);
        if (isEdit) {
          const data = await getProduct(id);
          const p = data.product;
          setForm({
            name: p.name, sku: p.sku || "", description: p.description, price: p.price, mrp: p.mrp || "",
            category: p.category._id, brand: p.brand || "", stock: p.stock, imagesText: p.images.join("\n"), isFeatured: p.isFeatured,
          });
        }
      } catch (error) {
        toast.error(getError(error));
      }
      setLoading(false);
    };
    loadData();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const images = form.imagesText.split("\n").map((line) => line.trim()).filter((line) => line !== "");

    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (form.price === "" || Number(form.price) < 0) newErrors.price = "Enter a valid price";
    if (!form.category) newErrors.category = "Select a category";
    if (images.length === 0) newErrors.images = "Add at least one image URL";
    if (!isEdit && (form.stock === "" || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock)))) {
      newErrors.stock = "Enter a whole number, 0 or more";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const body = {
      name: form.name,
      sku: form.sku,
      description: form.description,
      price: Number(form.price),
      mrp: Number(form.mrp) || 0,
      category: form.category,
      brand: form.brand,
      images: images,
      isFeatured: form.isFeatured,
    };
    if (!isEdit) body.stock = Number(form.stock);

    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(id, body);
        toast.success("Product updated");
      } else {
        await createProduct(body);
        toast.success("Product created");
      }
      navigate("/admin/products");
    } catch (error) {
      setErrors(getFieldErrors(error));
      toast.error(getError(error));
    }
    setSaving(false);
  };

  if (loading) return <Loader />;

  const categoryOptions = categories.map((c) => ({ value: c._id, label: c.name + (c.isActive ? "" : " (inactive)") }));

  return (
    <div className="bg-white rounded-lg shadow p-5 max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">{isEdit ? "Edit Product" : "Add Product"}</h1>
      <form onSubmit={handleSubmit}>
        <Input label="Name" name="name" value={form.name} onChange={handleChange} error={errors.name} />

        <div className="mb-3">
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            name="description"
            rows="3"
            className={"w-full border rounded px-3 py-2 text-sm " + (errors.description ? "border-red-500" : "border-slate-300")}
            value={form.description}
            onChange={handleChange}
          />
          {errors.description && <p className="text-red-600 text-xs mt-1">{errors.description}</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <Input label="Price (Rs.)" name="price" type="number" value={form.price} onChange={handleChange} error={errors.price} />
          <Input label="MRP (original price, optional)" name="mrp" type="number" value={form.mrp} onChange={handleChange} error={errors.mrp} />
        </div>

        <Select label="Category" name="category" value={form.category} placeholder="Select category" options={categoryOptions} onChange={handleChange} error={errors.category} />

        <div className="grid sm:grid-cols-3 gap-3">
          <Input label="Brand" name="brand" value={form.brand} onChange={handleChange} />
          <Input label="SKU" name="sku" value={form.sku} onChange={handleChange} />
          <Input label="Stock" name="stock" type="number" value={form.stock} onChange={handleChange} error={errors.stock} disabled={isEdit} />
        </div>
        {isEdit && <p className="text-xs text-slate-500 mb-3">To change the stock use the "Stock" button in the product list.</p>}

        <div className="mb-3">
          <label className="block text-sm font-medium text-slate-700 mb-1">Image URLs (one URL on each line)</label>
          <textarea
            name="imagesText"
            rows="3"
            className={"w-full border rounded px-3 py-2 text-sm " + (errors.images ? "border-red-500" : "border-slate-300")}
            value={form.imagesText}
            onChange={handleChange}
          />
          {errors.images && <p className="text-red-600 text-xs mt-1">{errors.images}</p>}
        </div>

        <label className="flex items-center gap-2 text-sm mb-4">
          <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} />
          Show on the home page as featured
        </label>

        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save product"}</Button>
          <Button color="gray" onClick={() => navigate("/admin/products")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
