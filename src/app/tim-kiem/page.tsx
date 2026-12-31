"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import SearchScreen from '@/screens/Search';
import { fetchProducts } from '@/services/api';

function SearchContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';

  const { data: products = [] } = useQuery({
    queryKey: ['products', 'search', q],
    queryFn: () => (q.trim() ? fetchProducts({ q }) : Promise.resolve([])),
    enabled: Boolean(q.trim()),
  });

  return <SearchScreen keyword={q} products={products} />;
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Đang tải...</div>}>
      <SearchContent />
    </Suspense>
  );
}
