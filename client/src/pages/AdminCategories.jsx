import { useState } from "react";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import { getCategories, createCategory, updateCategory, updateCategoryStatus } from "../services/categoryService";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { getFieldErrors } from "../utils/helpers";

const AdminCategories = () => {
  const { data, loading, error, reload } = useFetch(getCategories);
  const categories = data ? data.categories : [];

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); 
  const [form, setForm] = useState({ name: "", description: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({ name: category.name, description: category.description || "" });
    setErrors({});
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: "Category name is required" });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing._id, form);
        toast.success("Category updated");
      } else {
        await createCategory(form);
        toast.success("Category created");
      }
      setShowForm(false);
      reload();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getError(err));
    }
    setSaving(false);
  };

  const handleStatus = async () => {
    setSaving(true);
    try {
      await updateCategoryStatus(target._id, !target.isActive);
      toast.success("Category updated");
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setSaving(false);
    setTarget(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
        <Button onClick={openAdd}>+ Add Category</Button>
      </div>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <Table headings={["Name", "Description", "Status", "Actions"]} isEmpty={categories.length === 0} emptyText="No categories found">
          {categories.map((c) => (
            <tr key={c._id} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3">{c.name}</td>
              <td className="px-4 py-3">{c.description || "-"}</td>
              <td className="px-4 py-3">
                {c.isActive ? <span className="text-emerald-700 font-medium">Active</span> : <span className="text-red-600 font-medium">Inactive</span>}
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <Button color="gray" onClick={() => openEdit(c)}>Edit</Button>
                  <Button color={c.isActive ? "red" : "green"} onClick={() => setTarget(c)}>
                    {c.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={showForm} title={editing ? "Edit Category" : "Add Category"} onClose={() => setShowForm(false)}>
        <form onSubmit={handleSave}>
          <Input label="Name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <Input label="Description (optional)" name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button color="gray" onClick={() => setShowForm(false)}>Close</Button>
            <Button type="submit" disabled={saving}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={target !== null}
        title={target && target.isActive ? "Deactivate category" : "Activate category"}
        message={target && target.isActive ? "All products of " + target.name + " will be hidden from customers. Continue?" : "Activate this category?"}
        color={target && target.isActive ? "red" : "green"}
        disabled={saving}
        onConfirm={handleStatus}
        onClose={() => setTarget(null)}
      />
    </div>
  );
};

export default AdminCategories;
