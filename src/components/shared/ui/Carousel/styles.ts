import styled from 'styled-components';
import Image from 'next/image';

export const CarouselContainer = styled.div`
  position: relative;
  width: 100%;
  overflow: hidden;
  background-color: #15191b;
`;

export const CarouselTrack = styled.div<{ $currentIndex: number; $height?: number | string }>`
  display: flex;
  width: 100%;
  transition: transform 0.5s ease-in-out;
  transform: translateX(-${props => props.$currentIndex * 100}%);
  height: ${props =>
    typeof props.$height === 'number'
      ? `${props.$height}px`
      : props.$height || 'clamp(340px, 68vh, 660px)'};
`;

export const CarouselSlide = styled.div`
  min-width: 100%;
  flex: 0 0 100%;
  height: 100%;
  background-color: #15191b;
  position: relative;
  overflow: hidden;
  cursor: zoom-in;
`;

export const SlideBackdrop = styled(Image)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(22px) brightness(0.45);
  transform: scale(1.12);
  pointer-events: none;
`;

export const SlideImage = styled(Image)`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  position: relative;
  z-index: 2;
`;

export const Button = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(0, 0, 0, 0.45);
  color: white;
  border: none;
  cursor: pointer;
  z-index: 10;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: background-color 0.3s;

  &:hover {
    background-color: rgba(0, 0, 0, 0.85);
  }
`;

export const PrevButton = styled(Button)`
  left: 16px;
`;

export const NextButton = styled(Button)`
  right: 16px;
`;

export const DotsContainer = styled.div`
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 10;
`;

export const Dot = styled.button<{ $active: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background-color: ${props => (props.$active ? 'var(--primary-color, #D79B4B)' : 'rgba(255, 255, 255, 0.6)')};
  cursor: pointer;
  padding: 0;
  transition: background-color 0.3s;

  &:hover {
    background-color: ${props => (props.$active ? 'var(--primary-color, #D79B4B)' : 'rgba(255, 255, 255, 0.95)')};
  }
`;

export const FullscreenOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.94);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

export const FullscreenImageWrap = styled.div`
  position: relative;
  width: 96vw;
  height: 90vh;
`;

export const FullscreenCloseBtn = styled.button`
  position: fixed;
  top: 18px;
  right: 24px;
  z-index: 10001;
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;

  &:hover {
    background: #d79b4b;
  }
`;
