import { useState } from "react";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import { getCoupons, createCoupon, updateCoupon, updateCouponStatus } from "../services/couponService";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Select from "../components/Select";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { formatDate, getFieldErrors } from "../utils/helpers";

const emptyForm = { code: "", discountType: "percentage", value: "", minOrderValue: "", maxDiscount: "", expiryDate: "", usageLimit: "" };

const AdminCoupons = () => {
  const { data, loading, error, reload } = useFetch(getCoupons);
  const coupons = data ? data.coupons : [];

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // null means adding a new one
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      value: coupon.value,
      minOrderValue: coupon.minOrderValue || "",
      maxDiscount: coupon.maxDiscount || "",
      expiryDate: new Date(coupon.expiryDate).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }), 
      usageLimit: coupon.usageLimit,
    });
    setErrors({});
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!form.code.trim()) newErrors.code = "Code is required";
    if (form.value === "" || Number(form.value) < 0) newErrors.value = "Enter a valid value";
    else if (form.discountType === "percentage" && Number(form.value) > 100) newErrors.value = "Percentage cannot be more than 100";
    if (!form.expiryDate) newErrors.expiryDate = "Choose an expiry date";
    if (form.usageLimit === "" || Number(form.usageLimit) < 1 || !Number.isInteger(Number(form.usageLimit))) {
      newErrors.usageLimit = "Usage limit must be at least 1";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const body = {
      code: form.code,
      discountType: form.discountType,
      value: Number(form.value),
      minOrderValue: Number(form.minOrderValue) || 0,
      maxDiscount: Number(form.maxDiscount) || 0,
      expiryDate: form.expiryDate,
      usageLimit: Number(form.usageLimit),
    };

    setSaving(true);
    try {
      if (editing) {
        await updateCoupon(editing._id, body);
        toast.success("Coupon updated");
      } else {
        await createCoupon(body);
        toast.success("Coupon created");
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
      await updateCouponStatus(target._id, !target.isActive);
      toast.success("Coupon updated");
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
        <h1 className="text-2xl font-bold text-slate-800">Coupons</h1>
        <Button onClick={openAdd}>+ Add Coupon</Button>
      </div>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <Table headings={["Code", "Discount", "Min order", "Max discount", "Expires", "Used", "Status", "Actions"]} isEmpty={coupons.length === 0} emptyText="No coupons found">
          {coupons.map((c) => {
            const expired = new Date(c.expiryDate) < new Date();
            return (
              <tr key={c._id} className="border-t hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold">{c.code}</td>
                <td className="px-4 py-3">{c.discountType === "percentage" ? c.value + "%" : "Rs. " + c.value}</td>
                <td className="px-4 py-3">Rs. {c.minOrderValue}</td>
                <td className="px-4 py-3">{c.maxDiscount ? "Rs. " + c.maxDiscount : "-"}</td>
                <td className="px-4 py-3">{formatDate(c.expiryDate)}</td>
                <td className="px-4 py-3">{c.usedCount} / {c.usageLimit}</td>
                <td className="px-4 py-3">
                  {expired ? (
                    <span className="text-slate-500 font-medium">Expired</span>
                  ) : c.isActive ? (
                    <span className="text-emerald-700 font-medium">Active</span>
                  ) : (
                    <span className="text-red-600 font-medium">Inactive</span>
                  )}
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
            );
          })}
        </Table>
      )}

      <Modal open={showForm} title={editing ? "Edit Coupon" : "Add Coupon"} onClose={() => setShowForm(false)}>
        <form onSubmit={handleSave}>
          <Input label="Code" name="code" value={form.code} onChange={handleChange} error={errors.code} />
          <Select
            label="Discount type"
            name="discountType"
            value={form.discountType}
            onChange={handleChange}
            options={[
              { value: "percentage", label: "Percentage (%)" },
              { value: "flat", label: "Flat amount (Rs.)" },
            ]}
          />
          <Input label="Value" name="value" type="number" value={form.value} onChange={handleChange} error={errors.value} />
          <Input label="Minimum order value" name="minOrderValue" type="number" value={form.minOrderValue} onChange={handleChange} error={errors.minOrderValue} />
          {form.discountType === "percentage" && (
            <Input label="Maximum discount (Rs.)" name="maxDiscount" type="number" value={form.maxDiscount} onChange={handleChange} error={errors.maxDiscount} />
          )}
          <Input label="Expiry date (valid till the end of this day)" name="expiryDate" type="date" value={form.expiryDate} onChange={handleChange} error={errors.expiryDate} />
          <Input label="Usage limit (total uses)" name="usageLimit" type="number" value={form.usageLimit} onChange={handleChange} error={errors.usageLimit} />
          <div className="flex justify-end gap-2">
            <Button color="gray" onClick={() => setShowForm(false)}>Close</Button>
            <Button type="submit" disabled={saving}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={target !== null}
        title={target && target.isActive ? "Deactivate coupon" : "Activate coupon"}
        message={target ? "Are you sure you want to change the status of " + target.code + "?" : ""}
        color={target && target.isActive ? "red" : "green"}
        disabled={saving}
        onConfirm={handleStatus}
        onClose={() => setTarget(null)}
      />
    </div>
  );
};

export default AdminCoupons;
