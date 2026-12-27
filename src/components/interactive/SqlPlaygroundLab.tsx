"use client";

import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";

interface EmployeeRow {
  id: number;
  name: string;
  dept_id: number;
  salary: number;
}

interface DeptRow {
  id: number;
  dept_name: string;
}

const EMPLOYEES: EmployeeRow[] = [
  { id: 1, name: "Rafi", dept_id: 1, salary: 65000 },
  { id: 2, name: "Nadia", dept_id: 1, salary: 82000 },
  { id: 3, name: "Tanvir", dept_id: 2, salary: 54000 },
  { id: 4, name: "Mehedi", dept_id: 2, salary: 71000 },
  { id: 5, name: "Sadia", dept_id: 3, salary: 90000 },
];

const DEPARTMENTS: DeptRow[] = [
  { id: 1, dept_name: "Engineering" },
  { id: 2, dept_name: "QA" },
  { id: 3, dept_name: "Data" },
];

const EXERCISES = [
  {
    label: "1. Salary > 60k",
    sql: "SELECT name, salary FROM employees WHERE salary > 60000 ORDER BY salary DESC",
  },
  {
    label: "2. Top 2 Salaries",
    sql: "SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 2",
  },
  {
    label: "3. INNER JOIN Dept",
    sql: "SELECT e.name, d.dept_name, e.salary FROM employees e INNER JOIN departments d ON e.dept_id = d.id",
  },
  {
    label: "4. Dept Average (GROUP BY)",
    sql: "SELECT dept_id, COUNT(*) AS emp_count, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id",
  },
];

type ResultRow = Record<string, string | number>;

function runLocalSql(rawSql: string): { rows: ResultRow[]; error?: string } {
  const sql = rawSql.trim().replace(/;+$/, "");
  if (!/^select\s+/i.test(sql)) {
    return {
      rows: [],
      error: "Only read-only SELECT queries are allowed in this local sandbox.",
    };
  }

  try {
    const hasJoin = /\bjoin\s+departments\b/i.test(sql);
    const hasGroupBy = /\bgroup\s+by\s+dept_id\b/i.test(sql);

    let dataset: ResultRow[] = hasJoin
      ? EMPLOYEES.map((e) => {
          const d = DEPARTMENTS.find((dep) => dep.id === e.dept_id);
          return {
            id: e.id,
            name: e.name,
            dept_id: e.dept_id,
            dept_name: d?.dept_name ?? "NULL",
            salary: e.salary,
          };
        })
      : EMPLOYEES.map((e) => ({ ...e }));

    const whereMatch = sql.match(
      /\bwhere\s+(?:e\.)?(salary|dept_id|id)\s*(>=|<=|>|<|=)\s*(\d+)/i,
    );
    if (whereMatch) {
      const col = whereMatch[1].toLowerCase();
      const op = whereMatch[2];
      const num = Number(whereMatch[3]);
      dataset = dataset.filter((row) => {
        const val = Number(row[col]);
        if (op === ">") return val > num;
        if (op === "<") return val < num;
        if (op === ">=") return val >= num;
        if (op === "<=") return val <= num;
        return val === num;
      });
    }

    if (hasGroupBy) {
      const groups = new Map<number, number[]>();
      for (const row of dataset) {
        const key = Number(row.dept_id);
        const list = groups.get(key) ?? [];
        list.push(Number(row.salary));
        groups.set(key, list);
      }
      dataset = Array.from(groups.entries()).map(([dept_id, salaries]) => ({
        dept_id,
        emp_count: salaries.length,
        avg_salary: Math.round(
          salaries.reduce((a, b) => a + b, 0) / salaries.length,
        ),
        max_salary: Math.max(...salaries),
      }));
    }

    const orderMatch = sql.match(
      /\border\s+by\s+(?:e\.)?(\w+)(?:\s+(asc|desc))?/i,
    );
    if (orderMatch) {
      const col = orderMatch[1].toLowerCase();
      const desc = (orderMatch[2] ?? "asc").toLowerCase() === "desc";
      dataset = [...dataset].sort((a, b) => {
        const av = a[col];
        const bv = b[col];
        if (typeof av === "number" && typeof bv === "number") {
          return desc ? bv - av : av - bv;
        }
        return desc
          ? String(bv).localeCompare(String(av))
          : String(av).localeCompare(String(bv));
      });
    }

    const limitMatch = sql.match(/\blimit\s+(\d+)/i);
    if (limitMatch) {
      dataset = dataset.slice(0, Number(limitMatch[1]));
    }

    const selectMatch = sql.match(/^select\s+([\s\S]+?)\s+from\b/i);
    if (selectMatch && selectMatch[1].trim() !== "*" && !hasGroupBy) {
      const cols = selectMatch[1].split(",").map((c) => {
        const clean = c.trim().replace(/^(?:e|d)\./i, "");
        return clean.split(/\s+as\s+/i)[0].trim().toLowerCase();
      });
      dataset = dataset.map((row) => {
        const projected: ResultRow = {};
        for (const col of cols) {
          if (col in row) projected[col] = row[col];
        }
        return Object.keys(projected).length > 0 ? projected : row;
      });
    }

    return { rows: dataset };
  } catch {
    return {
      rows: [],
      error: "Could not parse query. Try one of the guided exercises.",
    };
  }
}

export function SqlPlaygroundLab() {
  const [query, setQuery] = useState(EXERCISES[0].sql);
  const [result, setResult] = useState(() => runLocalSql(EXERCISES[0].sql));

  function execute(sqlToRun: string) {
    setResult(runLocalSql(sqlToRun));
  }

  const columns = result.rows.length > 0 ? Object.keys(result.rows[0]) : [];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3">
      <div>
        <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
          INTERACTIVE LAB · LOCAL SQL SANDBOX (ISOLATED)
        </span>
        <p className="text-xs text-[var(--ink-muted)]">
          Sample tables: <code>employees(id, name, dept_id, salary)</code> &amp;{" "}
          <code>departments(id, dept_name)</code>
        </p>
      </div>

      {/* Guided exercises */}
      <div className="flex flex-wrap gap-1.5">
        {EXERCISES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => {
              setQuery(ex.sql);
              execute(ex.sql);
            }}
            className="px-2.5 py-1 rounded-lg bg-[var(--surface)] hover:bg-[#EFF6FF] border border-[var(--border)] hover:border-[#2563EB] text-[11px] font-bold text-[var(--ink-body)] cursor-pointer transition-colors"
          >
            {ex.label}
          </button>
        ))}
      </div>

      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        rows={2}
        aria-label="SQL query editor"
        className="w-full rounded-lg bg-[#0F172A] border border-[#1E293B] px-3 py-2 font-mono text-xs text-[#E2E8F0] focus:outline-none focus:border-[#2563EB]"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => execute(query)}
          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          Run Query
        </button>
        <button
          type="button"
          onClick={() => {
            setQuery(EXERCISES[0].sql);
            execute(EXERCISES[0].sql);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] text-[var(--ink-body)] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {result.error ? (
        <p className="text-xs font-mono text-[#B91C1C]">{result.error}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-xs font-mono border-collapse">
            <thead>
              <tr className="bg-[#EFF6FF] text-[#2563EB] border-b border-[var(--border)]">
                {columns.map((col) => (
                  <th key={col} className="px-3 py-1.5 text-left uppercase">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, idx) => (
                <tr key={idx} className="border-t border-[var(--border)] text-[var(--ink-body)]">
                  {columns.map((col) => (
                    <td key={col} className="px-3 py-1.5">
                      {String(row[col])}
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
