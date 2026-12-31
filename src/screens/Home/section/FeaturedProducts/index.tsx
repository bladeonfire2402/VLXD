"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import SectionTitle from '@/components/shared/ui/SectionTitle';
import ProductCard from '@/components/shared/ui/ProductCard';
import Button from '@/components/shared/ui/Button';
import { useRouter } from 'next/navigation';
import { RouteManager } from '@/constants/route';
import { MOCK_FEATURED_PRODUCTS } from '@/constants/data';
import { fetchProducts } from '@/services/api';
import { SectionWrapper, GridContainer, ButtonWrapper } from './styles';

const FeaturedProductsData = {
  TITLE: "SẢN PHẨM NỔI BẬT",
  SUBTITLE: "Các sản phẩm bán chạy nhất và được khách hàng yêu thích nhất.",
  VIEW_ALL_BTN: "Xem tất cả sản phẩm »"
};

const FeaturedProducts = () => {
  const router = useRouter();

  const { data: products = MOCK_FEATURED_PRODUCTS } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => fetchProducts({ featured: true }),
    initialData: MOCK_FEATURED_PRODUCTS,
  });

  const handleViewAll = () => {
    router.push(RouteManager.PRODUCTS);
  };

  return (
    <SectionWrapper>
      <SectionTitle
        title={FeaturedProductsData.TITLE}
        subtitle={FeaturedProductsData.SUBTITLE}
      />

      <GridContainer>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </GridContainer>

      <ButtonWrapper>
        <Button variant="outline" onClick={handleViewAll}>
          {FeaturedProductsData.VIEW_ALL_BTN}
        </Button>
      </ButtonWrapper>
    </SectionWrapper>
  );
};

export default FeaturedProducts;
