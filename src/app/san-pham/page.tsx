import ProductCategoryPage from '@/screens/ProductCategory';
import { getProductsForPage } from '@/server/pageData';

export const revalidate = 60;

export default async function SanPhamPage() {
  const products = await getProductsForPage();

  return (
    <ProductCategoryPage
      title="VẬT LIỆU XÂY DỰNG"
      description="Cung cấp mọi loại vật liệu xây dựng, đủ kích cỡ, giao hàng tận công trình khi quý khách có nhu cầu."
      products={products}
    />
  );
}
