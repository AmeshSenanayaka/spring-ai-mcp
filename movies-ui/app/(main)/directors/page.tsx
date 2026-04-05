"use client";

import { useCallback, useEffect, useState } from "react";
import { directorsApi } from "@/lib/graph-api";
import type { Director } from "@/lib/types";

export default function DirectorsPage() {
  const [rows, setRows] = useState<Director[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Director | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRows(await directorsApi.list());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      if (editing) {
        await directorsApi.update(editing.id, { name: name.trim() });
      } else {
        await directorsApi.create({ name: name.trim() });
      }
      setName("");
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this director?")) return;
    setError(null);
    try {
      await directorsApi.delete(id);
      if (editing?.id === id) {
        setEditing(null);
        setName("");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  function startEdit(d: Director) {
    setEditing(d);
    setName(d.name);
  }

  return (
    <div className="flex flex-1 flex-col p-8">
      <h1 className="text-2xl font-semibold text-zinc-100">Directors</h1>
      <p className="mt-1 text-sm text-zinc-500">
        CRUD via{" "}
        <code className="text-zinc-400">GET/POST/PUT/DELETE /api/directors</code>
      </p>

      {error && (
        <p className="mt-4 rounded-lg border border-red-900/50 bg-red-950/30 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex max-w-xl flex-wrap items-end gap-3 rounded-xl border border-zinc-800 bg-[#222] p-4"
      >
        <div className="min-w-[200px] flex-1">
          <label className="text-xs font-medium text-zinc-500">Name</label>
          <input
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-orange-600"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Director name"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-500"
        >
          {editing ? "Update" : "Create"}
        </button>
        {editing && (
          <button
            type="button"
            className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            onClick={() => {
              setEditing(null);
              setName("");
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <div className="mt-8 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50 text-xs uppercase text-zinc-500">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-zinc-500">
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-zinc-500">
                  No directors yet.
                </td>
              </tr>
            ) : (
              rows.map((d) => (
                <tr
                  key={d.id}
                  className="border-b border-zinc-800/80 hover:bg-zinc-900/40"
                >
                  <td className="px-4 py-3 font-mono text-zinc-400">{d.id}</td>
                  <td className="px-4 py-3 text-zinc-200">{d.name}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="mr-2 text-orange-400 hover:underline"
                      onClick={() => startEdit(d)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-red-400 hover:underline"
                      onClick={() => handleDelete(d.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
