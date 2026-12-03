"use client";

import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useKairosStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import type { JournalCategory, JournalPost } from "@/lib/types";
import { JournalFormModal } from "./journal-form-modal";

const CATEGORIES: (JournalCategory | "All")[] = [
  "All",
  "Strategy",
  "Psychology",
  "Buying",
  "Etiquette",
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function JournalManager() {
  const journal = useKairosStore((s) => s.journal);
  const deleteJournalPost = useKairosStore((s) => s.deleteJournalPost);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<JournalCategory | "All">("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<JournalPost | undefined>(undefined);

  const filtered = useMemo(() => {
    return journal.filter((p) => {
      const matchQuery =
        query.trim() === "" ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.excerpt.toLowerCase().includes(query.toLowerCase());
      const matchCategory = category === "All" || p.category === category;
      return matchQuery && matchCategory;
    });
  }, [journal, query, category]);

  function openAdd() {
    setEditing(undefined);
    setFormOpen(true);
  }

  function openEdit(post: JournalPost) {
    setEditing(post);
    setFormOpen(true);
  }

  function handleDelete(post: JournalPost) {
    if (window.confirm(`Delete "${post.title}"? This can't be undone.`)) {
      deleteJournalPost(post.id);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Journal Manager</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Write, edit, and publish journal articles. Changes appear on the
            public <Link href="/journal" className="text-accent hover:underline">/journal</Link> page immediately.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Write new post
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <Input
            placeholder="Search posts..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value as JournalCategory | "All")}
          className="sm:w-56"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-hairline">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface-3 text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Read time</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((post) => (
              <tr key={post.id} className="border-t border-hairline">
                <td className="px-5 py-4">
                  <p className="font-medium">{post.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">{post.excerpt}</p>
                </td>
                <td className="px-5 py-4 text-xs text-ink-muted">{post.category}</td>
                <td className="px-5 py-4 text-xs text-ink-muted">{formatDate(post.date)}</td>
                <td className="px-5 py-4 text-xs text-ink-muted">{post.readMinutes} min</td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/journal/${post.slug}`}
                      target="_blank"
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-3 hover:text-ink"
                      title="View on site"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => openEdit(post)}
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-3 hover:text-ink"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(post)}
                      className="rounded-full p-2 text-ink-muted hover:bg-red-500/10 hover:text-red-500"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">
                  No posts match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <JournalFormModal open={formOpen} onClose={() => setFormOpen(false)} post={editing} />
    </div>
  );
}
