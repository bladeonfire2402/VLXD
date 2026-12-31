import { Metadata } from 'next';
import NewsDetailScreen from '@/screens/NewsDetail';
import { getNewsDetailForPage } from '@/server/pageData';

export const revalidate = 60;

interface NewsDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = (await getNewsDetailForPage(slug))?.article;

  if (!article) {
    return { title: 'Không tìm thấy bài viết' };
  }

  return {
    title: `${article.title} | Tin tức Công ty Anh Tuấn`,
    description: article.summary,
  };
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params;
  const result = await getNewsDetailForPage(slug);

  return (
    <NewsDetailScreen
      slug={slug}
      initialArticle={result?.article}
      initialRelatedArticles={result?.relatedArticles}
    />
  );
}
