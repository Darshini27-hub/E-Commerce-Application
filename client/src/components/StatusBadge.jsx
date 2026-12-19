const colors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-slate-200 text-slate-700",
};

const StatusBadge = ({ status }) => {
  return (
    <span className={"px-2 py-1 rounded-full text-xs font-medium capitalize " + (colors[status] || "bg-slate-200 text-slate-700")}>
      {status}
    </span>
  );
};

export default StatusBadge;
