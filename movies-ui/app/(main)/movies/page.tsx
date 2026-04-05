"use client";

import { useCallback, useEffect, useState } from "react";
import { actorsApi, directorsApi, moviesApi } from "@/lib/graph-api";
import type { Actor, Director, Movie, MovieRequest } from "@/lib/types";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [actors, setActors] = useState<Actor[]>([]);
  const [directors, setDirectors] = useState<Director[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<Movie | null>(null);
  const [title, setTitle] = useState("");
  const [releaseYear, setReleaseYear] = useState<string>("");
  const [movieCover, setMovieCover] = useState("");
  const [directorId, setDirectorId] = useState<string>("");
  const [selectedActorIds, setSelectedActorIds] = useState<Set<number>>(
    new Set(),
  );

  const loadAll = useCallback(async () => {
    setError(null);
    try {
      const [m, a, d] = await Promise.all([
        moviesApi.list(),
        actorsApi.list(),
        directorsApi.list(),
      ]);
      setMovies(m);
      setActors(a);
      setDirectors(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setReleaseYear("");
    setMovieCover("");
    setDirectorId(directors[0]?.id?.toString() ?? "");
    setSelectedActorIds(new Set());
  }

  useEffect(() => {
    if (directors.length && !directorId) {
      setDirectorId(String(directors[0].id));
    }
  }, [directors, directorId]);

  function startEdit(m: Movie) {
    setEditing(m);
    setTitle(m.title);
    setReleaseYear(m.releaseYear != null ? String(m.releaseYear) : "");
    setMovieCover(m.movieCover ?? "");
    setDirectorId(String(m.directorId));
    setSelectedActorIds(new Set(m.actorIds));
  }

  function toggleActor(id: number) {
    setSelectedActorIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !directorId) return;
    const year = releaseYear.trim() ? parseInt(releaseYear, 10) : null;
    if (releaseYear.trim() && Number.isNaN(year)) {
      setError("Invalid release year");
      return;
    }
    const body: MovieRequest = {
      title: title.trim(),
      releaseYear: year,
      movieCover: movieCover.trim() || null,
      directorId: parseInt(directorId, 10),
      actorIds: Array.from(selectedActorIds),
    };
    setError(null);
    try {
      if (editing) {
        await moviesApi.update(editing.id, body);
      } else {
        await moviesApi.create(body);
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this movie?")) return;
    setError(null);
    try {
      await moviesApi.delete(id);
      if (editing?.id === id) resetForm();
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div className="flex flex-1 flex-col p-8">
      <h1 className="text-2xl font-semibold text-zinc-100">Movies</h1>
      <p className="mt-1 text-sm text-zinc-500">
        CRUD via{" "}
        <code className="text-zinc-400">GET/POST/PUT/DELETE /api/movies</code>
      </p>

      {error && (
        <p className="mt-4 rounded-lg border border-red-900/50 bg-red-950/30 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 max-w-3xl space-y-4 rounded-xl border border-zinc-800 bg-[#222] p-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-zinc-500">Title *</label>
            <input
              required
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-orange-600"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500">
              Release year
            </label>
            <input
              type="number"
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-orange-600"
              value={releaseYear}
              onChange={(e) => setReleaseYear(e.target.value)}
              placeholder="e.g. 2020"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-500">
            Director *
          </label>
          <select
            required
            className="mt-1 w-full max-w-md rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-orange-600"
            value={directorId}
            onChange={(e) => setDirectorId(e.target.value)}
          >
            {directors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-500">Cast</label>
          <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-zinc-700 bg-zinc-900/50 p-2">
            {actors.length === 0 ? (
              <p className="text-sm text-zinc-500">Add actors first.</p>
            ) : (
              <div className="grid gap-1 sm:grid-cols-2">
                {actors.map((a) => (
                  <label
                    key={a.id}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-zinc-800"
                  >
                    <input
                      type="checkbox"
                      checked={selectedActorIds.has(a.id)}
                      onChange={() => toggleActor(a.id)}
                    />
                    <span className="text-zinc-200">{a.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-500">
            Movie cover (base64 or text, optional)
          </label>
          <textarea
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-orange-600"
            rows={2}
            value={movieCover}
            onChange={(e) => setMovieCover(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-500"
          >
            {editing ? "Update movie" : "Create movie"}
          </button>
          {editing && (
            <button
              type="button"
              className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50 text-xs uppercase text-zinc-500">
              <th className="px-3 py-3">ID</th>
              <th className="px-3 py-3">Title</th>
              <th className="px-3 py-3">Year</th>
              <th className="px-3 py-3">Director</th>
              <th className="px-3 py-3">Cast</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  Loading…
                </td>
              </tr>
            ) : movies.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  No movies yet.
                </td>
              </tr>
            ) : (
              movies.map((m) => (
                <tr
                  key={m.id}
                  className="border-b border-zinc-800/80 hover:bg-zinc-900/40"
                >
                  <td className="px-3 py-3 font-mono text-zinc-400">{m.id}</td>
                  <td className="px-3 py-3 font-medium text-zinc-100">
                    {m.title}
                  </td>
                  <td className="px-3 py-3 text-zinc-300">
                    {m.releaseYear ?? "—"}
                  </td>
                  <td className="px-3 py-3 text-zinc-300">{m.directorName}</td>
                  <td className="max-w-xs truncate px-3 py-3 text-zinc-400">
                    {m.actorNames.join(", ") || "—"}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      className="mr-2 text-orange-400 hover:underline"
                      onClick={() => startEdit(m)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-red-400 hover:underline"
                      onClick={() => handleDelete(m.id)}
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
