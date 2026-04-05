import { useState, useMemo } from "react";
import { Search, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ScoreBadge from "./ScoreBadge";
import { toast } from "sonner";

interface Student {
  id: number;
  name: string;
  dept: string;
  aptitude: number;
  dsa: number;
  interview: number;
  resume: number;
  aiScore: number;
  status: "Ready" | "Developing" | "At Risk";
}

interface StudentTableProps {
  data: Student[];
}

type SortKey = keyof Student;

const StudentTable = ({ data }: StudentTableProps) => {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("aiScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const perPage = 10;

  const filtered = useMemo(() => {
    let result = data.filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.dept.toLowerCase().includes(search.toLowerCase())
    );
    result.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return sortDir === "asc" ? av - bv : bv - av;
      return sortDir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return result;
  }, [data, search, sortKey, sortDir]);

  const paged = filtered.slice(page * perPage, (page + 1) * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const handleExport = () => {
    const csv = [
      ["Name", "Dept", "Aptitude", "DSA", "Interview", "Resume", "AI Score", "Status"].join(","),
      ...data.map((s) => [s.name, s.dept, s.aptitude, s.dsa, s.interview, s.resume, s.aiScore, s.status].join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "students.csv"; a.click();
    toast.success("CSV exported successfully");
  };

  const cols: { key: SortKey; label: string }[] = [
    { key: "name", label: "Name" },
    { key: "dept", label: "Dept" },
    { key: "aptitude", label: "Aptitude" },
    { key: "dsa", label: "DSA" },
    { key: "interview", label: "Interview" },
    { key: "resume", label: "Resume" },
    { key: "aiScore", label: "AI Score" },
    { key: "status", label: "Status" },
    { key: "id", label: "Action" }, // Using "id" here as placeholder since it won't be sorted by Action
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="pl-9 bg-card border-border text-foreground"
          />
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {cols.map((c) => (
                <th
                  key={c.key}
                  className="text-left px-3 py-2 text-xs text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground"
                  onClick={() => handleSort(c.key)}
                >
                  {c.label} {sortKey === c.key && c.key !== "id" ? (sortDir === "asc" ? "↑" : "↓") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((s) => (
              <tr key={s.id} className="border-b border-border hover:bg-muted/30">
                <td className="px-3 py-2 text-foreground font-medium">{s.name}</td>
                <td className="px-3 py-2 text-muted-foreground">{s.dept}</td>
                <td className="px-3 py-2 font-mono">{s.aptitude}%</td>
                <td className="px-3 py-2 font-mono">{s.dsa}%</td>
                <td className="px-3 py-2 font-mono">{s.interview}%</td>
                <td className="px-3 py-2 font-mono">{s.resume}%</td>
                <td className="px-3 py-2 font-mono font-bold">{s.aiScore}</td>
                <td className="px-3 py-2"><ScoreBadge score={s.aiScore} /></td>
                <td className="px-3 py-2">
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => toast.success(`Reviewing ${s.name}`)}>
                    Review
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</Button>
          <span className="text-xs text-muted-foreground">{page + 1} / {totalPages}</span>
          <Button variant="ghost" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
};

export default StudentTable;
