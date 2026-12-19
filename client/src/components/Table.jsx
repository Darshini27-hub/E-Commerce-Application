const Table = ({ headings, isEmpty, emptyText = "Nothing to show", children }) => {
  if (isEmpty) {
    return <div className="bg-white rounded-lg shadow p-6 text-center text-slate-500">{emptyText}</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-100 text-slate-700">
          <tr>
            {headings.map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
};

export default Table;
