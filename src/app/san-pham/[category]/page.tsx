import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductCategoryPage from '@/screens/ProductCategory';
import { getCategoryForPage, getProductsForPage } from '@/server/pageData';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const categoryInfo = await getCategoryForPage(category);

  if (!categoryInfo) {
    return {
      title: 'Danh mục không tồn tại - Anh Tuấn',
      description: 'Không tìm thấy danh mục sản phẩm.',
    };
  }

  const description =
    categoryInfo.description ||
    `Danh sách các sản phẩm thuộc danh mục ${categoryInfo.name} tại Vật liệu xây dựng Anh Tuấn.`;

  return {
    title: `${categoryInfo.name} | Vật liệu xây dựng Anh Tuấn`,
    description,
    openGraph: {
      title: `${categoryInfo.name} - Công ty TNHH Anh Tuấn`,
      description,
    },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const categoryInfo = await getCategoryForPage(category);

  if (!categoryInfo) {
    notFound();
  }

  const products = await getProductsForPage(category);

  return (
    <ProductCategoryPage
      title={categoryInfo.name.toUpperCase()}
      description={categoryInfo.description}
      products={products}
    />
  );
}
