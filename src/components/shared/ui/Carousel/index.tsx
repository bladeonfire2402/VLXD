"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  CarouselContainer,
  CarouselTrack,
  CarouselSlide,
  SlideBackdrop,
  SlideImage,
  PrevButton,
  NextButton,
  DotsContainer,
  Dot,
  FullscreenOverlay,
  FullscreenImageWrap,
  FullscreenCloseBtn,
} from './styles';

interface CarouselProps {
  images: string[];
  autoPlay?: boolean;
  interval?: number;
  hideButtonCtr?: boolean;
  height?: number | string;
}

const Carousel: React.FC<CarouselProps> = ({
  images,
  autoPlay = true,
  interval = 3000,
  hideButtonCtr = false,
  height = 'clamp(340px, 68vh, 660px)',
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fullscreenImg, setFullscreenImg] = useState<string | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
  }, [images.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  }, [images.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  useEffect(() => {
    if (!autoPlay || images.length <= 1 || fullscreenImg) return;

    const slideInterval = setInterval(nextSlide, interval);
    return () => clearInterval(slideInterval);
  }, [autoPlay, interval, nextSlide, images.length, fullscreenImg]);

  useEffect(() => {
    if (!fullscreenImg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenImg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenImg]);

  if (!images || images.length === 0) return null;

  return (
    <>
      <CarouselContainer>
        <CarouselTrack $currentIndex={currentIndex} $height={height}>
          {images.map((img, index) => (
            <CarouselSlide
              key={index}
              onClick={() => setFullscreenImg(img)}
              title="Bấm để phóng to toàn màn hình"
            >
              <SlideBackdrop
                src={img}
                alt=""
                fill
                aria-hidden="true"
                sizes="100vw"
              />
              <SlideImage
                src={img}
                alt={`Slide ${index + 1}`}
                fill
                priority={index === 0}
                sizes="100vw"
              />
            </CarouselSlide>
          ))}
        </CarouselTrack>

        {images.length > 1 && (
          <>
            {!hideButtonCtr && (
              <>
                <PrevButton onClick={prevSlide} aria-label="Ảnh trước">
                  &#10094;
                </PrevButton>
                <NextButton onClick={nextSlide} aria-label="Ảnh tiếp theo">
                  &#10095;
                </NextButton>
              </>
            )}

            <DotsContainer>
              {images.map((_, index) => (
                <Dot
                  key={index}
                  $active={index === currentIndex}
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </DotsContainer>
          </>
        )}
      </CarouselContainer>

      {fullscreenImg && (
        <FullscreenOverlay onClick={() => setFullscreenImg(null)}>
          <FullscreenCloseBtn type="button" onClick={() => setFullscreenImg(null)}>
            Đóng ✕
          </FullscreenCloseBtn>
          <FullscreenImageWrap onClick={(e) => e.stopPropagation()}>
            <Image
              src={fullscreenImg}
              alt="Xem toàn bộ hình ảnh"
              fill
              sizes="100vw"
              style={{ objectFit: 'contain' }}
            />
          </FullscreenImageWrap>
        </FullscreenOverlay>
      )}
    </>
  );
};

export default Carousel;
