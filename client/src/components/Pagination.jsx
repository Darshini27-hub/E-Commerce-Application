const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) return null;

  const numbers = [];
  for (let i = 1; i <= pages; i++) numbers.push(i);

  return (
    <div className="flex justify-center flex-wrap gap-1 mt-4">
      <button disabled={page === 1} onClick={() => onChange(page - 1)} className="px-3 py-1 border rounded bg-white disabled:opacity-40">
        Prev
      </button>
      {numbers.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={"px-3 py-1 border rounded " + (n === page ? "bg-indigo-600 text-white" : "bg-white hover:bg-slate-100")}
        >
          {n}
        </button>
      ))}
      <button disabled={page === pages} onClick={() => onChange(page + 1)} className="px-3 py-1 border rounded bg-white disabled:opacity-40">
        Next
      </button>
    </div>
  );
};

export default Pagination;
