"use client";

import React from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import {
  AdminOrder,
  deleteAdminOrder,
  updateAdminOrderStatus,
} from '@/services/adminApi';
import { Card, Select, DangerButton, TableWrap, Table, EmptyState } from '../styles';

interface OrdersTabProps {
  orders: AdminOrder[];
  onRefresh: () => void;
}

const ORDER_STATUS_OPTIONS: Array<{ value: AdminOrder['status']; label: string }> = [
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'contacted', label: 'Đã liên hệ' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' },
];

export const OrdersTab: React.FC<OrdersTabProps> = ({ orders, onRefresh }) => {
  const handleStatusChange = async (id: string, status: AdminOrder['status']) => {
    try {
      await updateAdminOrderStatus(id, status);
      toast.success('Đã cập nhật trạng thái đơn hàng.');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Cập nhật thất bại.');
    }
  };

  const handleDelete = async (order: AdminOrder) => {
    if (
      !window.confirm(
        `Xóa đơn hàng "${order.product_name}" của khách ${order.customer_name}?`
      )
    ) {
      return;
    }
    try {
      await deleteAdminOrder(order.id);
      toast.success('Đã xóa đơn hàng.');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xóa đơn hàng thất bại.');
    }
  };

  return (
    <Card>
      <TableWrap>
        {orders.length === 0 ? (
          <EmptyState>Chưa có đơn đặt hàng nào từ khách hàng.</EmptyState>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Sản phẩm</th>
                <th>Khách hàng</th>
                <th>Nội dung đặt hàng</th>
                <th>Trạng thái</th>
                <th>Xóa</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                    {new Date(order.created_at).toLocaleString('vi-VN')}
                  </td>
                  <td>
                    <strong>{order.product_name}</strong>
                  </td>
                  <td>
                    <div>
                      <strong>{order.customer_name}</strong>
                    </div>
                    <div style={{ fontSize: 13, color: '#475569' }}>
                      {order.customer_phone}
                    </div>
                    {order.customer_email && (
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        {order.customer_email}
                      </div>
                    )}
                  </td>
                  <td style={{ maxWidth: 320, whiteSpace: 'pre-wrap' }}>
                    {order.message}
                  </td>
                  <td>
                    <Select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          e.target.value as AdminOrder['status']
                        )
                      }
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td>
                    <DangerButton type="button" onClick={() => handleDelete(order)}>
                      <Trash2 size={14} />
                    </DangerButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </TableWrap>
    </Card>
  );
};
