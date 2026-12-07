export default function FileSection({ title, count, columns, items, empty = "مفيش سجلات", icon: Icon }) {
  const list = items || [];
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-heading text-sm font-extrabold">
          {Icon && <Icon className="h-4 w-4 text-primary" />}
          {title}
        </h3>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{count ?? list.length}</span>
      </div>
      {list.length === 0 ? (
        <p className="py-3 text-center text-[11px] text-muted-foreground">{empty}</p>
      ) : (
        <div className="max-h-72 overflow-auto rounded-xl border border-border/60">
          <table className="w-full text-right text-[11px]">
            <thead className="sticky top-0 bg-muted/90 backdrop-blur">
              <tr>
                {columns.map((c) => (
                  <th key={c.label} className="whitespace-nowrap px-2 py-1.5 font-bold text-muted-foreground">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((row, index) => (
                <tr key={row.id || index} className="border-t border-border/40">
                  {columns.map((c) => (
                    <td key={c.label} className="whitespace-nowrap px-2 py-1.5 align-top">
                      {c.get ? c.get(row) : row[c.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}