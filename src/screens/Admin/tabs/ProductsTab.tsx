"use client";

import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { ProductCategoryItem } from '@/services/api';
import {
  AdminProduct,
  ProductPayload,
  createAdminProduct,
  deleteAdminProduct,
  slugifyVietnamese,
  updateAdminProduct,
} from '@/services/adminApi';
import {
  Card,
  Toolbar,
  FilterGroup,
  Input,
  Select,
  Textarea,
  PrimaryButton,
  SecondaryButton,
  EditButton,
  DangerButton,
  TableWrap,
  Table,
  Badge,
  EmptyState,
  ModalOverlay,
  ModalBox,
  ModalHeader,
  FormGrid,
  Field,
  CheckboxRow,
  ModalFooter,
} from '../styles';

interface ProductsTabProps {
  products: AdminProduct[];
  categories: ProductCategoryItem[];
  onRefresh: () => void;
}

const emptyForm = (defaultCategory: string) => ({
  name: '',
  slug: '',
  categorySlug: defaultCategory,
  thumbnail: '/images/product/da-1x2.png',
  imagesText: '',
  details: '',
  tagsText: '',
  price: '',
  isFeatured: false,
  isActive: true,
  sortOrder: 0,
});

export const ProductsTab: React.FC<ProductsTabProps> = ({
  products,
  categories,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() =>
    emptyForm(categories[0]?.slug || 'da-xay-dung')
  );

  const filtered = products.filter((p) => {
    const matchCategory = !categoryFilter || p.categorySlug === categoryFilter;
    const kw = search.trim().toLowerCase();
    const matchSearch =
      !kw ||
      p.name.toLowerCase().includes(kw) ||
      p.slug.toLowerCase().includes(kw) ||
      p.category.toLowerCase().includes(kw);
    return matchCategory && matchSearch;
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(categories[0]?.slug || 'da-xay-dung'));
    setIsModalOpen(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditingId(String(p.id));
    setForm({
      name: p.name,
      slug: p.slug,
      categorySlug: p.categorySlug,
      thumbnail: p.thumbnail,
      imagesText: (p.images || []).join('\n'),
      details: p.details || '',
      tagsText: (p.tags || []).join(', '),
      price: p.price || '',
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false,
      sortOrder: p.sortOrder || 0,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error('Vui lòng nhập tên và slug sản phẩm.');
      return;
    }

    const images = form.imagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = form.tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProductPayload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      categorySlug: form.categorySlug,
      thumbnail: form.thumbnail.trim(),
      images: images.length > 0 ? images : [form.thumbnail.trim()],
      details: form.details.trim(),
      tags,
      price: form.price.trim() || null,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder) || 0,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload);
        toast.success('Cập nhật sản phẩm thành công!');
      } else {
        await createAdminProduct(payload);
        toast.success('Thêm sản phẩm mới thành công!');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lưu sản phẩm thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: AdminProduct) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${p.name}"?`)) return;
    try {
      await deleteAdminProduct(String(p.id));
      toast.success('Đã xóa sản phẩm.');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xóa sản phẩm thất bại.');
    }
  };

  return (
    <Card>
      <Toolbar>
        <FilterGroup>
          <Input
            placeholder="Tìm theo tên hoặc slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </Select>
        </FilterGroup>

        <PrimaryButton type="button" onClick={openCreate}>
          <Plus size={16} /> Thêm sản phẩm
        </PrimaryButton>
      </Toolbar>

      <TableWrap>
        {filtered.length === 0 ? (
          <EmptyState>Chưa có sản phẩm nào phù hợp.</EmptyState>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Tên sản phẩm</th>
                <th>Danh mục</th>
                <th>Giá</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.thumbnail}
                      alt={p.name}
                      style={{
                        width: 52,
                        height: 40,
                        objectFit: 'cover',
                        borderRadius: 4,
                        background: '#f1f5f9',
                      }}
                    />
                  </td>
                  <td>
                    <strong>{p.name}</strong>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{p.slug}</div>
                  </td>
                  <td>{p.category}</td>
                  <td>{p.price || 'Liên hệ'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {p.isFeatured && <Badge $tone="gold">Nổi bật</Badge>}
                      <Badge $tone={p.isActive !== false ? 'green' : 'gray'}>
                        {p.isActive !== false ? 'Đang hiện' : 'Đang ẩn'}
                      </Badge>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <EditButton type="button" onClick={() => openEdit(p)}>
                        <Pencil size={14} /> Sửa
                      </EditButton>
                      <DangerButton type="button" onClick={() => handleDelete(p)}>
                        <Trash2 size={14} /> Xóa
                      </DangerButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </TableWrap>

      {isModalOpen && (
        <ModalOverlay onClick={() => setIsModalOpen(false)}>
          <ModalBox onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <h3>{editingId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>
              <SecondaryButton type="button" onClick={() => setIsModalOpen(false)}>
                Đóng
              </SecondaryButton>
            </ModalHeader>

            <form onSubmit={handleSave}>
              <FormGrid>
                <Field>
                  <label>Tên sản phẩm *</label>
                  <Input
                    value={form.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: nextName,
                        slug: editingId ? prev.slug : slugifyVietnamese(nextName),
                      }));
                    }}
                    placeholder="Ví dụ: Đá 1x2 xanh"
                    required
                  />
                </Field>

                <Field>
                  <label>Slug đường dẫn *</label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="da-1x2-xanh"
                    required
                  />
                </Field>

                <Field>
                  <label>Danh mục *</label>
                  <Select
                    value={form.categorySlug}
                    onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field>
                  <label>Giá hiển thị (để trống = Liên hệ)</label>
                  <Input
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="Ví dụ: 380.000đ / khối"
                  />
                </Field>

                <Field $full>
                  <label>Ảnh đại diện (URL hoặc /images/...) *</label>
                  <Input
                    value={form.thumbnail}
                    onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                    placeholder="/images/product/da-1x2.png"
                    required
                  />
                </Field>

                <Field $full>
                  <label>Thư viện ảnh phụ (mỗi dòng 1 đường dẫn ảnh)</label>
                  <Textarea
                    value={form.imagesText}
                    onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
                    placeholder={'/images/product/da-1x2.png\n/images/projects/bai-da-xay-dung.jpg'}
                    style={{ minHeight: 75 }}
                  />
                </Field>

                <Field $full>
                  <label>Mô tả chi tiết</label>
                  <Textarea
                    value={form.details}
                    onChange={(e) => setForm({ ...form, details: e.target.value })}
                    placeholder="Thông số kỹ thuật, ứng dụng công trình..."
                  />
                </Field>

                <Field $full>
                  <label>Tags (cách nhau bằng dấu phẩy)</label>
                  <Input
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    placeholder="đá 1x2, đá xây dựng, đá bê tông"
                  />
                </Field>

                <Field $full>
                  <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                    <CheckboxRow>
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      />
                      Hiển thị ở Sản phẩm nổi bật
                    </CheckboxRow>
                    <CheckboxRow>
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      />
                      Đang kích hoạt (hiển thị trên web)
                    </CheckboxRow>
                  </div>
                </Field>
              </FormGrid>

              <ModalFooter>
                <SecondaryButton type="button" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
                </PrimaryButton>
              </ModalFooter>
            </form>
          </ModalBox>
        </ModalOverlay>
      )}
    </Card>
  );
};
