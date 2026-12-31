import { Metadata } from 'next';
import AdminScreen from '@/screens/Admin';

export const metadata: Metadata = {
  title: 'Quản trị hệ thống | VLXD Anh Tuấn',
  description: 'Trang quản trị sản phẩm, tin tức, đơn đặt hàng và liên hệ VLXD Anh Tuấn.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminScreen />;
}
