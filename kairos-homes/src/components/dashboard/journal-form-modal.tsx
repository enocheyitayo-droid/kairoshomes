"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { useKairosStore } from "@/lib/store";
import { slugify } from "@/lib/utils";
import type { ArtVariant, JournalCategory, JournalPost } from "@/lib/types";

const ART_OPTIONS: { value: ArtVariant; label: string }[] = [
  { value: "villa-dusk", label: "Villa at Dusk" },
  { value: "loft-twilight", label: "Industrial Loft, Twilight" },
  { value: "estate-amber", label: "Amber Estate" },
  { value: "coastal-glow", label: "Coastal Glow" },
];

const CATEGORIES: JournalCategory[] = ["Strategy", "Psychology", "Buying", "Etiquette"];

interface FormValues {
  title: string;
  slug: string;
  category: JournalCategory;
  date: string;
  excerpt: string;
  art: ArtVariant;
  readMinutes: string;
  body: string; // one paragraph per blank-line-separated block
}

function postToForm(post?: JournalPost): FormValues {
  if (!post) {
    return {
      title: "",
      slug: "",
      category: "Strategy",
      date: new Date().toISOString().slice(0, 10),
      excerpt: "",
      art: "villa-dusk",
      readMinutes: "5",
      body: "",
    };
  }
  return {
    title: post.title,
    slug: post.slug,
    category: post.category,
    date: post.date.slice(0, 10),
    excerpt: post.excerpt,
    art: post.art,
    readMinutes: String(post.readMinutes),
    body: post.body.join("\n\n"),
  };
}

export function JournalFormModal({
  open,
  onClose,
  post,
}: {
  open: boolean;
  onClose: () => void;
  post?: JournalPost;
}) {
  const addJournalPost = useKairosStore((s) => s.addJournalPost);
  const updateJournalPost = useKairosStore((s) => s.updateJournalPost);
  const [values, setValues] = useState<FormValues>(() => postToForm(post));

  useEffect(() => {
    if (open) setValues(postToForm(post));
  }, [open, post]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bodyParagraphs = values.body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const payload = {
      title: values.title,
      slug: values.slug || slugify(values.title),
      category: values.category,
      date: new Date(values.date).toISOString(),
      excerpt: values.excerpt,
      art: values.art,
      readMinutes: Number(values.readMinutes) || 5,
      body: bodyParagraphs,
    };

    if (post) {
      updateJournalPost(post.id, payload);
    } else {
      addJournalPost(payload);
    }
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-2xl" title="Journal post">
      <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-8">
        <h3 className="font-display text-2xl">
          {post ? "Edit journal post" : "Write new journal post"}
        </h3>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Title</Label>
            <Input
              required
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
            />
          </div>
          <div>
            <Label>Slug</Label>
            <Input
              placeholder={slugify(values.title) || "auto-generated"}
              value={values.slug}
              onChange={(e) => setValues({ ...values, slug: e.target.value })}
            />
          </div>
          <div>
            <Label>Date</Label>
            <Input
              type="date"
              required
              value={values.date}
              onChange={(e) => setValues({ ...values, date: e.target.value })}
            />
          </div>
          <div>
            <Label>Category</Label>
            <Select
              value={values.category}
              onChange={(e) => setValues({ ...values, category: e.target.value as JournalCategory })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Read time (minutes)</Label>
            <Input
              type="number"
              min={1}
              value={values.readMinutes}
              onChange={(e) => setValues({ ...values, readMinutes: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Header illustration</Label>
            <Select
              value={values.art}
              onChange={(e) => setValues({ ...values, art: e.target.value as ArtVariant })}
            >
              {ART_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-5">
          <Label>Excerpt (1-2 sentences, shown on the Journal index)</Label>
          <Textarea
            required
            rows={3}
            value={values.excerpt}
            onChange={(e) => setValues({ ...values, excerpt: e.target.value })}
          />
        </div>

        <div className="mt-5">
          <Label>Body — separate paragraphs with a blank line</Label>
          <Textarea
            required
            rows={14}
            value={values.body}
            onChange={(e) => setValues({ ...values, body: e.target.value })}
            placeholder="First paragraph.\n\nSecond paragraph.\n\nAnd so on."
          />
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{post ? "Save changes" : "Publish post"}</Button>
        </div>
      </form>
    </Modal>
  );
}
