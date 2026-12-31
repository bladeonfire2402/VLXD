import styled from 'styled-components';
import Image from 'next/image';

export const SectionWrapper = styled.section`
  width: 100%;
  padding: 60px 20px;
  background-color: #f8f9fa;
`;

export const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

export const GalleryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

export const GalleryCard = styled.div`
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  cursor: zoom-in;
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.14);
  }

  &:hover img {
    transform: scale(1.04);
  }
`;

export const ImageBox = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background-color: #15191b;
`;

export const StyledImage = styled(Image)`
  object-fit: contain;
  transition: transform 0.4s ease;
`;

export const CaptionBox = styled.div`
  padding: 12px 14px;
  background-color: #ffffff;
`;

export const CaptionTitle = styled.h4`
  font-size: 14px;
  font-weight: 700;
  color: #202426;
  margin: 0 0 4px 0;
  line-height: 1.4;
`;

export const CaptionTag = styled.span`
  font-size: 12px;
  color: #b86b32;
  font-weight: 500;
`;

export const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.94);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

export const LightboxContent = styled.div`
  position: relative;
  width: 96vw;
  height: 92vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

export const LightboxImageWrap = styled.div`
  position: relative;
  width: 100%;
  flex: 1;
  min-height: 0;
`;

export const LightboxCaption = styled.div`
  width: 100%;
  padding: 12px 8px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  gap: 12px;
`;

export const NavButton = styled.button<{ $side: 'left' | 'right' }>`
  position: fixed;
  top: 50%;
  ${({ $side }) => ($side === 'left' ? 'left: 16px;' : 'right: 16px;')}
  transform: translateY(-50%);
  z-index: 10001;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  font-size: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #d79b4b;
  }
`;

export const CloseButton = styled.button`
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;

  &:hover {
    background: #d79b4b;
  }
`;
