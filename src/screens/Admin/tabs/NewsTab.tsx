"use client";

import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { ContentBlock, NewsArticle } from '@/interface/news/news';
import {
  NewsPayload,
  createAdminNews,
  deleteAdminNews,
  slugifyVietnamese,
  updateAdminNews,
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

interface NewsTabProps {
  newsList: NewsArticle[];
  onRefresh: () => void;
}

const NEWS_CATEGORIES = [
  { id: 'cat-1', name: 'Thị trường Vật liệu', slug: 'thi-truong-vat-lieu' },
  { id: 'cat-2', name: 'Kinh nghiệm hay', slug: 'kinh-nghiem-hay' },
  { id: 'cat-3', name: 'Sản phẩm mới', slug: 'san-pham-moi' },
  { id: 'cat-4', name: 'Nội thất', slug: 'noi-that' },
];

function blocksToPlainText(blocks: ContentBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === 'heading') return `## ${block.content}`;
      if (block.type === 'paragraph') return block.content;
      if (block.type === 'quote') return `> ${block.content}`;
      if (block.type === 'list') return block.items.map((item) => `- ${item}`).join('\n');
      return '';
    })
    .filter(Boolean)
    .join('\n\n');
}

function plainTextToBlocks(text: string): ContentBlock[] {
  const chunks = text
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);

  return chunks.map((chunk): ContentBlock => {
    if (chunk.startsWith('## ')) {
      return { type: 'heading', level: 2, content: chunk.slice(3).trim() };
    }
    if (chunk.startsWith('> ')) {
      return { type: 'quote', content: chunk.slice(2).trim() };
    }
    const lines = chunk.split('\n').map((l) => l.trim());
    if (lines.every((l) => l.startsWith('- '))) {
      return {
        type: 'list',
        style: 'unordered',
        items: lines.map((l) => l.slice(2).trim()),
      };
    }
    return { type: 'paragraph', content: chunk };
  });
}

const emptyNewsForm = () => ({
  title: '',
  slug: '',
  thumbnailUrl: '/images/projects/tram-tron-be-tong.jpg',
  summary: '',
  contentText: '',
  authorName: 'Ban Biên Tập Anh Tuấn',
  categorySlug: NEWS_CATEGORIES[0].slug,
  tagsText: '',
  isFeatured: false,
  isActive: true,
});

export const NewsTab: React.FC<NewsTabProps> = ({ newsList, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyNewsForm);

  const filtered = newsList.filter((item) => {
    const kw = search.trim().toLowerCase();
    return (
      !kw ||
      item.title.toLowerCase().includes(kw) ||
      item.category.name.toLowerCase().includes(kw)
    );
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyNewsForm());
    setIsModalOpen(true);
  };

  const openEdit = (article: NewsArticle) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      slug: article.slug,
      thumbnailUrl: article.thumbnailUrl,
      summary: article.summary,
      contentText: blocksToPlainText(article.content || []),
      authorName: article.author?.name || 'Ban Biên Tập Anh Tuấn',
      categorySlug: article.category?.slug || NEWS_CATEGORIES[0].slug,
      tagsText: (article.tags || []).join(', '),
      isFeatured: Boolean(article.isFeatured),
      isActive: article.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const contentBlocks = plainTextToBlocks(form.contentText);
    if (!form.title.trim() || !form.slug.trim() || contentBlocks.length === 0) {
      toast.error('Vui lòng nhập đầy đủ tiêu đề, slug và nội dung bài viết.');
      return;
    }

    const category =
      NEWS_CATEGORIES.find((c) => c.slug === form.categorySlug) || NEWS_CATEGORIES[0];

    const payload: NewsPayload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      summary: form.summary.trim(),
      content: contentBlocks,
      author: { id: 'author-admin', name: form.authorName.trim() || 'Admin' },
      category,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminNews(editingId, payload);
        toast.success('Cập nhật bài viết thành công!');
      } else {
        await createAdminNews(payload);
        toast.success('Đăng bài viết mới thành công!');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lưu bài viết thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (article: NewsArticle) => {
    if (!window.confirm(`Bạn có chắc muốn xóa bài viết "${article.title}"?`)) return;
    try {
      await deleteAdminNews(article.id);
      toast.success('Đã xóa bài viết.');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xóa bài viết thất bại.');
    }
  };

  return (
    <Card>
      <Toolbar>
        <FilterGroup>
          <Input
            placeholder="Tìm tiêu đề hoặc chuyên mục..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </FilterGroup>
        <PrimaryButton type="button" onClick={openCreate}>
          <Plus size={16} /> Đăng bài viết
        </PrimaryButton>
      </Toolbar>

      <TableWrap>
        {filtered.length === 0 ? (
          <EmptyState>Chưa có bài viết nào.</EmptyState>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Tiêu đề</th>
                <th>Chuyên mục</th>
                <th>Lượt xem</th>
                <th>Ngày đăng</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((article) => (
                <tr key={article.id}>
                  <td style={{ maxWidth: 360 }}>
                    <strong>{article.title}</strong>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{article.slug}</div>
                  </td>
                  <td>{article.category?.name}</td>
                  <td>{article.viewsCount ?? 0}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(article.publishedAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {article.isFeatured && <Badge $tone="gold">Nổi bật</Badge>}
                      <Badge $tone={article.isActive !== false ? 'green' : 'gray'}>
                        {article.isActive !== false ? 'Công khai' : 'Đang ẩn'}
                      </Badge>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <EditButton type="button" onClick={() => openEdit(article)}>
                        <Pencil size={14} /> Sửa
                      </EditButton>
                      <DangerButton type="button" onClick={() => handleDelete(article)}>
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
              <h3>{editingId ? 'Chỉnh sửa bài viết' : 'Đăng bài viết mới'}</h3>
              <SecondaryButton type="button" onClick={() => setIsModalOpen(false)}>
                Đóng
              </SecondaryButton>
            </ModalHeader>

            <form onSubmit={handleSave}>
              <FormGrid>
                <Field $full>
                  <label>Tiêu đề bài viết *</label>
                  <Input
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: editingId ? prev.slug : slugifyVietnamese(nextTitle),
                      }));
                    }}
                    required
                  />
                </Field>

                <Field>
                  <label>Slug *</label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    required
                  />
                </Field>

                <Field>
                  <label>Chuyên mục</label>
                  <Select
                    value={form.categorySlug}
                    onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field>
                  <label>Tác giả</label>
                  <Input
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  />
                </Field>

                <Field>
                  <label>Ảnh bìa (URL hoặc /images/...) *</label>
                  <Input
                    value={form.thumbnailUrl}
                    onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                    required
                  />
                </Field>

                <Field $full>
                  <label>Tóm tắt *</label>
                  <Textarea
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    style={{ minHeight: 70 }}
                    required
                  />
                </Field>

                <Field $full>
                  <label>
                    Nội dung bài viết * (mỗi đoạn cách nhau 1 dòng trống; hỗ trợ `## Tiêu đề`, `- Gạch đầu dòng`, `&gt; Trích dẫn`)
                  </label>
                  <Textarea
                    value={form.contentText}
                    onChange={(e) => setForm({ ...form, contentText: e.target.value })}
                    style={{ minHeight: 160 }}
                    required
                  />
                </Field>

                <Field $full>
                  <label>Tags (cách nhau bằng dấu phẩy)</label>
                  <Input
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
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
                      Bài viết nổi bật
                    </CheckboxRow>
                    <CheckboxRow>
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      />
                      Công khai
                    </CheckboxRow>
                  </div>
                </Field>
              </FormGrid>

              <ModalFooter>
                <SecondaryButton type="button" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : 'Đăng bài'}
                </PrimaryButton>
              </ModalFooter>
            </form>
          </ModalBox>
        </ModalOverlay>
      )}
    </Card>
  );
};
