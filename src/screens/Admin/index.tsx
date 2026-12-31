"use client";

import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Lock,
  LogOut,
  RefreshCw,
  Package,
  Newspaper,
  ShoppingCart,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  adminLogin,
  checkBackendHealth,
  clearAdminToken,
  fetchAdminCategories,
  fetchAdminMessages,
  fetchAdminNews,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminStats,
  verifyAdminSession,
} from '@/services/adminApi';
import { ProductsTab } from './tabs/ProductsTab';
import { NewsTab } from './tabs/NewsTab';
import { OrdersTab } from './tabs/OrdersTab';
import { MessagesTab } from './tabs/MessagesTab';
import {
  PageWrapper,
  Container,
  LoginCard,
  LoginTitle,
  LoginSubtitle,
  HealthBanner,
  HeaderBar,
  PageTitle,
  ActionGroup,
  StatsGrid,
  StatCard,
  StatLabel,
  StatValue,
  StatSub,
  TabsBar,
  TabButton,
  Input,
  PrimaryButton,
  SecondaryButton,
  Field,
} from './styles';

type AdminTab = 'products' | 'news' | 'orders' | 'messages';

const AdminScreen = () => {
  const queryClient = useQueryClient();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  const { data: health, refetch: refetchHealth } = useQuery({
    queryKey: ['admin', 'health'],
    queryFn: checkBackendHealth,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    verifyAdminSession().then((ok) => {
      setIsAuthenticated(ok);
      setAuthChecked(true);
    });
  }, []);

  const dbConnected = health?.database === 'connected';
  const queriesEnabled = isAuthenticated && dbConnected;

  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: fetchAdminStats,
    enabled: queriesEnabled,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: fetchAdminCategories,
    enabled: queriesEnabled,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: fetchAdminProducts,
    enabled: queriesEnabled,
  });

  const { data: newsList = [] } = useQuery({
    queryKey: ['admin', 'news'],
    queryFn: fetchAdminNews,
    enabled: queriesEnabled,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: fetchAdminOrders,
    enabled: queriesEnabled,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['admin', 'messages'],
    queryFn: fetchAdminMessages,
    enabled: queriesEnabled,
  });

  const handleRefreshAll = () => {
    refetchHealth();
    queryClient.invalidateQueries({ queryKey: ['admin'] });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoggingIn(true);
    try {
      await adminLogin(password);
      setIsAuthenticated(true);
      setPassword('');
      toast.success('Đăng nhập trang quản trị thành công!');
      handleRefreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setIsAuthenticated(false);
    queryClient.removeQueries({ queryKey: ['admin'] });
    toast.info('Đã đăng xuất quản trị.');
  };

  const renderHealthBanner = () => {
    if (!health) return null;
    if (health.database === 'connected') {
      return (
        <HealthBanner $variant="ok">
          <span>
            <strong>Backend & Supabase đã kết nối thành công.</strong> Mọi thao tác thêm/sửa/xóa đều lưu trực tiếp vào Database.
          </span>
        </HealthBanner>
      );
    }
    if (health.database === 'not_configured') {
      return (
        <HealthBanner $variant="warn">
          <span>
            <strong>Chưa cấu hình Database Supabase:</strong> Hãy đặt biến <code>DATABASE_URL</code> (file <code>.env.local</code> khi chạy trên máy, hoặc Environment Variables trên Vercel).
          </span>
          <SecondaryButton type="button" onClick={handleRefreshAll}>
            Kiểm tra lại
          </SecondaryButton>
        </HealthBanner>
      );
    }
    return (
      <HealthBanner $variant="error">
        <span>
          <strong>Lỗi kết nối Backend/DB:</strong> {health.message}
        </span>
        <SecondaryButton type="button" onClick={handleRefreshAll}>
          Thử lại
        </SecondaryButton>
      </HealthBanner>
    );
  };

  if (!authChecked) {
    return (
      <PageWrapper>
        <Container style={{ textAlign: 'center', paddingTop: 80 }}>
          Đang kiểm tra phiên đăng nhập...
        </Container>
      </PageWrapper>
    );
  }

  if (!isAuthenticated) {
    return (
      <PageWrapper>
        <Container>
          <LoginCard>
            <LoginTitle>
              <Lock size={22} color="#d79b4b" /> Quản trị VLXD Anh Tuấn
            </LoginTitle>
            <LoginSubtitle>
              Đăng nhập để quản lý sản phẩm, tin tức, đơn đặt hàng và lời nhắn khách hàng.
            </LoginSubtitle>

            {renderHealthBanner()}

            <form onSubmit={handleLogin}>
              <Field style={{ marginBottom: 16 }}>
                <label>Mật khẩu quản trị</label>
                <Input
                  type="password"
                  placeholder="Nhập mật khẩu (mặc định dev: admin123)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                />
              </Field>
              <PrimaryButton
                type="submit"
                disabled={loggingIn}
                style={{ width: '100%', justifyContent: 'center', padding: '11px 16px' }}
              >
                {loggingIn ? 'Đang đăng nhập...' : 'Đăng nhập quản trị'}
              </PrimaryButton>
            </form>
          </LoginCard>
        </Container>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Container>
        <HeaderBar>
          <PageTitle>Bảng điều khiển quản trị</PageTitle>
          <ActionGroup>
            <SecondaryButton type="button" onClick={handleRefreshAll}>
              <RefreshCw size={15} /> Làm mới
            </SecondaryButton>
            <SecondaryButton type="button" onClick={handleLogout}>
              <LogOut size={15} /> Đăng xuất
            </SecondaryButton>
          </ActionGroup>
        </HeaderBar>

        {renderHealthBanner()}

        <StatsGrid>
          <StatCard>
            <StatLabel>Tổng sản phẩm</StatLabel>
            <StatValue>{stats?.products ?? products.length}</StatValue>
            <StatSub>{stats?.categories ?? categories.length} danh mục</StatSub>
          </StatCard>
          <StatCard>
            <StatLabel>Bài viết tin tức</StatLabel>
            <StatValue>{stats?.news ?? newsList.length}</StatValue>
            <StatSub>Đang quản lý trên DB</StatSub>
          </StatCard>
          <StatCard>
            <StatLabel>Đơn đặt hàng</StatLabel>
            <StatValue>{stats?.ordersTotal ?? orders.length}</StatValue>
            <StatSub>{stats?.ordersPending ?? 0} đơn chờ xử lý</StatSub>
          </StatCard>
          <StatCard>
            <StatLabel>Lời nhắn liên hệ</StatLabel>
            <StatValue>{stats?.messagesTotal ?? messages.length}</StatValue>
            <StatSub>{stats?.messagesNew ?? 0} lời nhắn mới</StatSub>
          </StatCard>
        </StatsGrid>

        <TabsBar>
          <TabButton
            type="button"
            $active={activeTab === 'products'}
            onClick={() => setActiveTab('products')}
          >
            <Package size={16} /> Sản phẩm ({products.length})
          </TabButton>
          <TabButton
            type="button"
            $active={activeTab === 'news'}
            onClick={() => setActiveTab('news')}
          >
            <Newspaper size={16} /> Tin tức ({newsList.length})
          </TabButton>
          <TabButton
            type="button"
            $active={activeTab === 'orders'}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingCart size={16} /> Đơn đặt hàng ({orders.length})
          </TabButton>
          <TabButton
            type="button"
            $active={activeTab === 'messages'}
            onClick={() => setActiveTab('messages')}
          >
            <MessageSquare size={16} /> Lời nhắn ({messages.length})
          </TabButton>
        </TabsBar>

        {activeTab === 'products' && (
          <ProductsTab
            products={products}
            categories={categories}
            onRefresh={handleRefreshAll}
          />
        )}
        {activeTab === 'news' && (
          <NewsTab newsList={newsList} onRefresh={handleRefreshAll} />
        )}
        {activeTab === 'orders' && (
          <OrdersTab orders={orders} onRefresh={handleRefreshAll} />
        )}
        {activeTab === 'messages' && (
          <MessagesTab messages={messages} onRefresh={handleRefreshAll} />
        )}
      </Container>
    </PageWrapper>
  );
};

export default AdminScreen;
