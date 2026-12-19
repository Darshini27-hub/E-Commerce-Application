import { useState } from "react";
import toast from "react-hot-toast";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { getUsers, getUser, updateUserStatus } from "../services/userService";
import Table from "../components/Table";
import Button from "../components/Button";
import Modal from "../components/Modal";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import ConfirmModal from "../components/ConfirmModal";
import getError from "../utils/getError";
import { formatDate } from "../utils/helpers";

const AdminUsers = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 500);
  const { data, loading, error, reload } = useFetch(getUsers, { search: debouncedSearch, page, limit: 10 });
  const users = data ? data.users : [];
  const [target, setTarget] = useState(null); 
  const [saving, setSaving] = useState(false);
  const [details, setDetails] = useState(null); 

  const showDetails = async (id) => {
    try {
      setDetails(await getUser(id));
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const handleBlock = async () => {
    setSaving(true);
    try {
      await updateUserStatus(target._id, !target.isBlocked);
      toast.success(target.isBlocked ? "User unblocked" : "User blocked");
      reload();
    } catch (err) {
      toast.error(getError(err));
    }
    setSaving(false);
    setTarget(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Customers</h1>

      <input
        className="border border-slate-300 rounded px-3 py-2 text-sm w-full max-w-sm mb-4"
        placeholder="Search by name or email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {error && <p className="text-red-600 mb-2">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <Table headings={["Name", "Email", "Phone", "Joined", "Status", "Actions"]} isEmpty={users.length === 0} emptyText="No customers found">
          {users.map((u) => (
            <tr key={u._id} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3">{u.name}</td>
              <td className="px-4 py-3">{u.email}</td>
              <td className="px-4 py-3">{u.phone || "-"}</td>
              <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
              <td className="px-4 py-3">
                {u.isBlocked ? <span className="text-red-600 font-medium">Blocked</span> : <span className="text-emerald-700 font-medium">Active</span>}
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <Button color="gray" onClick={() => showDetails(u._id)}>View</Button>
                  <Button color={u.isBlocked ? "green" : "red"} onClick={() => setTarget(u)}>
                    {u.isBlocked ? "Unblock" : "Block"}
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
        title={target && target.isBlocked ? "Unblock customer" : "Block customer"}
        message={target ? (target.isBlocked ? "Unblock " + target.name + "?" : "Block " + target.name + "? He will not be able to login.") : ""}
        color={target && target.isBlocked ? "green" : "red"}
        disabled={saving}
        onConfirm={handleBlock}
        onClose={() => setTarget(null)}
      />

      <Modal open={details !== null} title="Customer details" onClose={() => setDetails(null)}>
        {details && (
          <div className="text-sm space-y-2">
            <p><b>Name:</b> {details.user.name}</p>
            <p><b>Email:</b> {details.user.email}</p>
            <p><b>Phone:</b> {details.user.phone || "-"}</p>
            <p><b>Total orders:</b> {details.orderCount}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsers;
