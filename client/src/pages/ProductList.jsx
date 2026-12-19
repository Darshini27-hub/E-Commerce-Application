import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getProducts, getBrands } from "../services/productService";
import { getCategories } from "../services/categoryService";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import Select from "../components/Select";
import Input from "../components/Input";
import Button from "../components/Button";
import Loader from "../components/Loader";

const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const inStock = searchParams.get("inStock") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;

  const [minText, setMinText] = useState(minPrice);
  const [maxText, setMaxText] = useState(maxPrice);
  useEffect(() => {
    setMinText(minPrice);
    setMaxText(maxPrice);
  }, [minPrice, maxPrice]);

  const categories = useFetch(getCategories);
  const brands = useFetch(getBrands);
  const { data, loading, error } = useFetch(getProducts, { search, category, brand, minPrice, maxPrice, inStock, sort, page, limit: 12 });

  const setFilter = (name, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(name, value);
    else params.delete(name);
    if (name !== "page") params.delete("page");
    setSearchParams(params);
  };

  const applyPrice = () => {
    const params = new URLSearchParams(searchParams);
    if (minText) params.set("minPrice", minText);
    else params.delete("minPrice");
    if (maxText) params.set("maxPrice", maxText);
    else params.delete("maxPrice");
    params.delete("page");
    setSearchParams(params);
  };

  const categoryOptions = categories.data ? categories.data.categories.map((c) => ({ value: c._id, label: c.name })) : [];
  const brandOptions = brands.data ? brands.data.brands.map((b) => ({ value: b, label: b })) : [];

  return (
    <div className="md:flex gap-6">
      {/* filter sidebar */}
      <div className="md:w-60 md:shrink-0 mb-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="font-semibold text-slate-800 mb-3">Filters</h2>
          <Select label="Category" name="category" value={category} placeholder="All categories" options={categoryOptions} onChange={(e) => setFilter("category", e.target.value)} />
          <Select label="Brand" name="brand" value={brand} placeholder="All brands" options={brandOptions} onChange={(e) => setFilter("brand", e.target.value)} />
          <div className="flex gap-2">
            <Input label="Min price" name="minPrice" type="number" min="0" value={minText} onChange={(e) => setMinText(e.target.value)} />
            <Input label="Max price" name="maxPrice" type="number" min="0" value={maxText} onChange={(e) => setMaxText(e.target.value)} />
          </div>
          <Button color="outline" className="mb-3" onClick={applyPrice}>
            Apply price
          </Button>
          <label className="flex items-center gap-2 text-sm mb-3">
            <input type="checkbox" checked={inStock === "true"} onChange={(e) => setFilter("inStock", e.target.checked ? "true" : "")} />
            In stock only
          </label>
          <Button color="gray" onClick={() => setSearchParams({})}>
            Clear all
          </Button>
        </div>
      </div>

      {/* products */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h1 className="text-xl font-bold text-slate-800">
            {search ? 'Results for "' + search + '"' : "All products"}{" "}
            {data && <span className="text-sm font-normal text-slate-500">({data.total})</span>}
          </h1>
          <select className="border border-slate-300 rounded px-3 py-2 text-sm bg-white" value={sort} onChange={(e) => setFilter("sort", e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>

        {error && <p className="text-red-600 mb-2">{error}</p>}
        {loading && <Loader />}
        {!loading && data && data.products.length === 0 && (
          <div className="bg-white rounded-lg shadow p-8 text-center text-slate-500">No products found</div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {!loading && data && data.products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>

        {data && <Pagination page={data.page} pages={data.pages} onChange={(n) => setFilter("page", n)} />}
      </div>
    </div>
  );
};

export default ProductList;
