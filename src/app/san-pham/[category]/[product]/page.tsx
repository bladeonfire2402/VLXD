import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetailPage from '@/screens/ProductDetail';
import { getCategoryForPage, getProductDetailForPage } from '@/server/pageData';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ category: string; product: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, product: productSlug } = await params;

  if (!(await getCategoryForPage(category))) {
    return { title: 'Sản phẩm không tồn tại - Anh Tuấn' };
  }

  const product = (await getProductDetailForPage(productSlug))?.product;

  if (!product || product.categorySlug !== category) {
    return {
      title: 'Không tìm thấy sản phẩm - Anh Tuấn',
      description: 'Sản phẩm bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ.',
    };
  }

  return {
    title: `${product.name} | Vật liệu xây dựng Anh Tuấn`,
    description: product.details,
    openGraph: {
      title: `${product.name} - Công ty TNHH Anh Tuấn`,
      description: product.details,
      images: [{ url: product.thumbnail, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { category, product: productSlug } = await params;

  if (!(await getCategoryForPage(category))) {
    notFound();
  }

  const result = await getProductDetailForPage(productSlug);

  if (!result || result.product.categorySlug !== category) {
    notFound();
  }

  return (
    <ProductDetailPage product={result.product} relatedProducts={result.relatedProducts} />
  );
}
