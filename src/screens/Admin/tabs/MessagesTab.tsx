"use client";

import React from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import {
  AdminMessage,
  deleteAdminMessage,
  updateAdminMessageStatus,
} from '@/services/adminApi';
import { Card, Select, DangerButton, TableWrap, Table, EmptyState } from '../styles';

interface MessagesTabProps {
  messages: AdminMessage[];
  onRefresh: () => void;
}

const MESSAGE_STATUS_OPTIONS: Array<{ value: AdminMessage['status']; label: string }> = [
  { value: 'new', label: 'Mới' },
  { value: 'read', label: 'Đã xem' },
  { value: 'replied', label: 'Đã phản hồi' },
];

export const MessagesTab: React.FC<MessagesTabProps> = ({ messages, onRefresh }) => {
  const handleStatusChange = async (id: string, status: AdminMessage['status']) => {
    try {
      await updateAdminMessageStatus(id, status);
      toast.success('Đã cập nhật trạng thái lời nhắn.');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Cập nhật thất bại.');
    }
  };

  const handleDelete = async (msg: AdminMessage) => {
    if (!window.confirm(`Xóa lời nhắn của khách ${msg.name}?`)) return;
    try {
      await deleteAdminMessage(msg.id);
      toast.success('Đã xóa lời nhắn.');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xóa lời nhắn thất bại.');
    }
  };

  return (
    <Card>
      <TableWrap>
        {messages.length === 0 ? (
          <EmptyState>Chưa có lời nhắn liên hệ nào.</EmptyState>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Người gửi</th>
                <th>Nội dung lời nhắn</th>
                <th>Trạng thái</th>
                <th>Xóa</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <tr key={msg.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                    {new Date(msg.created_at).toLocaleString('vi-VN')}
                  </td>
                  <td>
                    <div>
                      <strong>{msg.name}</strong>
                    </div>
                    <div style={{ fontSize: 13, color: '#475569' }}>{msg.phone}</div>
                    {msg.email && (
                      <div style={{ fontSize: 12, color: '#64748b' }}>{msg.email}</div>
                    )}
                  </td>
                  <td style={{ maxWidth: 420, whiteSpace: 'pre-wrap' }}>{msg.message}</td>
                  <td>
                    <Select
                      value={msg.status}
                      onChange={(e) =>
                        handleStatusChange(
                          msg.id,
                          e.target.value as AdminMessage['status']
                        )
                      }
                    >
                      {MESSAGE_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td>
                    <DangerButton type="button" onClick={() => handleDelete(msg)}>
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
