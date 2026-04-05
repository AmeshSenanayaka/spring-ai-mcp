"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { actorsApi, directorsApi, moviesApi } from "@/lib/graph-api";
import type { Movie } from "@/lib/types";

/* ── colour tokens ─────────────────────────────────────────── */
const ORANGE = "#ea580c";
const ORANGE_MUTED = "#9a3412";
const ZINC_GRID = "#3f3f46";
const ZINC_TEXT = "#a1a1aa";
const PIE_COLORS = ["#ea580c", "#f97316", "#2563eb", "#16a34a", "#9333ea", "#0891b2"];

/* ── custom tooltip ────────────────────────────────────────── */
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm shadow-lg">
      {label && <p className="mb-1 font-medium text-zinc-200">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="text-zinc-400">
          <span className="font-semibold text-orange-400">{p.value}</span>{" "}
          {p.name ?? "movies"}
        </p>
      ))}
    </div>
  );
}

/* ── dashboard ─────────────────────────────────────────────── */
export default function DashboardPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [actorCount, setActorCount] = useState<number | null>(null);
  const [directorCount, setDirectorCount] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [m, a, d] = await Promise.all([
          moviesApi.list(),
          actorsApi.list(),
          directorsApi.list(),
        ]);
        if (!cancelled) {
          setMovies(m);
          setActorCount(a.length);
          setDirectorCount(d.length);
        }
      } catch (e) {
        if (!cancelled)
          setErr(e instanceof Error ? e.message : "Failed to load stats");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  /* ── derived chart data ── */
  const byYear = Object.entries(
    movies.reduce<Record<string, number>>((acc, m) => {
      const y = m.releaseYear ? String(m.releaseYear) : "Unknown";
      acc[y] = (acc[y] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, count]) => ({ year, count }));

  const byDirector = Object.entries(
    movies.reduce<Record<string, number>>((acc, m) => {
      acc[m.directorName] = (acc[m.directorName] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([director, count]) => ({ director, count }));

  const pieData = [
    { name: "Movies", value: movies.length },
    { name: "Actors", value: actorCount ?? 0 },
    { name: "Directors", value: directorCount ?? 0 },
  ].filter((d) => d.value > 0);

  const avgCastSize =
    movies.length > 0
      ? (movies.reduce((s, m) => s + m.actorNames.length, 0) / movies.length).toFixed(1)
      : "—";

  return (
    <div className="flex flex-1 flex-col gap-8 p-8">
      {/* header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Live stats from{" "}
          <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-300">
            movies-service
          </code>
        </p>
      </div>

      {err && (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {err} — is the graph assistant running on port 8080?
        </p>
      )}

      {/* stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Movies" value={loading ? "—" : movies.length} href="/movies" icon="🎬" />
        <StatCard title="Actors" value={loading ? "—" : (actorCount ?? "—")} href="/actors" icon="🎭" />
        <StatCard title="Directors" value={loading ? "—" : (directorCount ?? "—")} href="/directors" icon="🎥" />
        <StatCard title="Avg cast size" value={loading ? "—" : avgCastSize} icon="👥" />
      </div>

      {/* charts row 1 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* movies by year bar chart */}
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-[#1c1c1c] p-6">
          <h2 className="mb-1 text-sm font-semibold text-zinc-200">Movies by Release Year</h2>
          <p className="mb-4 text-xs text-zinc-500">Number of movies released per year</p>
          {loading ? (
            <SkeletonChart />
          ) : byYear.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byYear} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ZINC_GRID} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: ZINC_TEXT, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: ZINC_TEXT, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="count" name="movies" fill={ORANGE} radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* content mix donut */}
        <div className="rounded-xl border border-zinc-800 bg-[#1c1c1c] p-6">
          <h2 className="mb-1 text-sm font-semibold text-zinc-200">Content Mix</h2>
          <p className="mb-4 text-xs text-zinc-500">Breakdown by entity type</p>
          {loading ? (
            <SkeletonChart />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-3 space-y-1.5">
                {pieData.map((d, i) => (
                  <li key={d.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-zinc-400">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      {d.name}
                    </span>
                    <span className="font-semibold tabular-nums text-zinc-200">{d.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* charts row 2 — directors */}
      <div className="rounded-xl border border-zinc-800 bg-[#1c1c1c] p-6">
        <h2 className="mb-1 text-sm font-semibold text-zinc-200">Movies per Director</h2>
        <p className="mb-4 text-xs text-zinc-500">Top directors by number of movies in the catalogue</p>
        {loading ? (
          <SkeletonChart />
        ) : byDirector.length === 0 ? (
          <EmptyChart />
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(byDirector.length * 44, 160)}>
            <BarChart
              layout="vertical"
              data={byDirector}
              margin={{ top: 0, right: 24, left: 8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={ZINC_GRID} horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: ZINC_TEXT, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="director"
                width={130}
                tick={{ fill: ZINC_TEXT, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="count" name="movies" radius={[0, 4, 4, 0]} maxBarSize={28}>
                {byDirector.map((_, i) => (
                  <Cell
                    key={i}
                    fill={i === 0 ? ORANGE : i === 1 ? "#f97316" : ORANGE_MUTED}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/chat"
          className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-500"
        >
          Open MCP Chat
        </Link>
        <Link
          href="/movies"
          className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
        >
          Manage movies
        </Link>
      </div>
    </div>
  );
}

/* ── sub-components ─────────────────────────────────────────── */
function StatCard({
  title,
  value,
  href,
  icon,
}: {
  title: string;
  value: string | number;
  href?: string;
  icon: string;
}) {
  const inner = (
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{title}</p>
        <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-100">{value}</p>
      </div>
      <span className="text-2xl opacity-60">{icon}</span>
    </div>
  );
  const cls =
    "rounded-xl border border-zinc-800 bg-[#1c1c1c] p-5 transition hover:border-zinc-600";
  return href ? (
    <Link href={href} className={cls}>{inner}</Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

function SkeletonChart() {
  return (
    <div className="flex h-[160px] items-center justify-center">
      <p className="text-sm text-zinc-600 animate-pulse">Loading…</p>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[160px] items-center justify-center">
      <p className="text-sm text-zinc-600">No data yet</p>
    </div>
  );
}
