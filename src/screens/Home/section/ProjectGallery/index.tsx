"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import SectionTitle from '@/components/shared/ui/SectionTitle';
import { AssetManagers } from '@/constants/assets';
import {
  SectionWrapper,
  Container,
  GalleryGrid,
  GalleryCard,
  ImageBox,
  StyledImage,
  CaptionBox,
  CaptionTitle,
  CaptionTag,
  LightboxOverlay,
  LightboxContent,
  LightboxImageWrap,
  LightboxCaption,
  NavButton,
  CloseButton,
} from './styles';

interface ProjectPhoto {
  id: string;
  src: string;
  title: string;
  tag: string;
}

const PROJECT_PHOTOS: ProjectPhoto[] = [
  {
    id: 'proj-1',
    src: AssetManagers.projects.tramTronBeTong,
    title: 'Trạm trộn bê tông & bãi tập kết cát',
    tag: 'Trạm trộn Anh Tuấn',
  },
  {
    id: 'proj-2',
    src: AssetManagers.projects.xeBonBetonAnhTuan,
    title: 'Xe bồn BETON ANH TUẤN dưới băng tải',
    tag: 'Bê tông thương phẩm',
  },
  {
    id: 'proj-3',
    src: AssetManagers.projects.baiDaXayDung,
    title: 'Bãi tập kết đá xây dựng & xe ben HOWO',
    tag: 'Đá xây dựng',
  },
  {
    id: 'proj-4',
    src: AssetManagers.projects.doiXeBetonAnhTuan,
    title: 'Đội xe bồn vận chuyển BETON ANH TUẤN',
    tag: 'Năng lực vận tải',
  },
  {
    id: 'proj-5',
    src: AssetManagers.projects.xeBonAnhTuanTienPhong,
    title: 'Xe bồn Anh Tuấn — Tiên Phong & Chất Lượng',
    tag: 'Bê tông thương phẩm',
  },
  {
    id: 'proj-6',
    src: AssetManagers.projects.tramNghienBangTai,
    title: 'Hệ thống trạm nghiền & băng tải cấp liệu',
    tag: 'Trang thiết bị',
  },
  {
    id: 'proj-7',
    src: AssetManagers.projects.toanCanhTramTron,
    title: 'Toàn cảnh trạm trộn bê tông 4 silo xi măng',
    tag: 'Trạm trộn Anh Tuấn',
  },
  {
    id: 'proj-8',
    src: AssetManagers.projects.baiVatLieuHoaLoi,
    title: 'Kho bãi tập kết vật liệu tại Hòa Lợi',
    tag: 'Kho bãi vật liệu',
  },
];

const ProjectGallery = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : prev === 0 ? PROJECT_PHOTOS.length - 1 : prev - 1
    );
  }, []);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : prev === PROJECT_PHOTOS.length - 1 ? 0 : prev + 1
    );
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, handlePrev, handleNext]);

  const selectedPhoto = selectedIndex !== null ? PROJECT_PHOTOS[selectedIndex] : null;

  return (
    <SectionWrapper>
      <Container>
        <SectionTitle
          title="HÌNH ẢNH CÔNG TRÌNH & TRẠM TRỘN"
          subtitle="Hình ảnh thực tế hệ thống trạm trộn bê tông, kho bãi cát đá và đội xe vận chuyển của VLXD Anh Tuấn."
        />

        <GalleryGrid>
          {PROJECT_PHOTOS.map((photo, index) => (
            <GalleryCard key={photo.id} onClick={() => setSelectedIndex(index)}>
              <ImageBox>
                <StyledImage
                  src={photo.src}
                  alt={photo.title}
                  fill
                  sizes="(max-width: 576px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </ImageBox>
              <CaptionBox>
                <CaptionTitle>{photo.title}</CaptionTitle>
                <CaptionTag>{photo.tag}</CaptionTag>
              </CaptionBox>
            </GalleryCard>
          ))}
        </GalleryGrid>
      </Container>

      {selectedPhoto && (
        <LightboxOverlay onClick={() => setSelectedIndex(null)}>
          <NavButton
            type="button"
            $side="left"
            aria-label="Ảnh trước"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
          >
            &#10094;
          </NavButton>

          <LightboxContent onClick={(e) => e.stopPropagation()}>
            <LightboxImageWrap>
              <Image
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                fill
                sizes="100vw"
                style={{ objectFit: 'contain' }}
              />
            </LightboxImageWrap>
            <LightboxCaption>
              <span>
                {selectedPhoto.title} ({(selectedIndex ?? 0) + 1}/{PROJECT_PHOTOS.length})
              </span>
              <CloseButton type="button" onClick={() => setSelectedIndex(null)}>
                Đóng ✕
              </CloseButton>
            </LightboxCaption>
          </LightboxContent>

          <NavButton
            type="button"
            $side="right"
            aria-label="Ảnh tiếp theo"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
          >
            &#10095;
          </NavButton>
        </LightboxOverlay>
      )}
    </SectionWrapper>
  );
};

export default ProjectGallery;
