import { JournalArticleClient } from "@/components/journal/journal-article-client";

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <JournalArticleClient slug={slug} />;
}
