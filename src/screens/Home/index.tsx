"use client";

import { HomeWrapper } from './styles';
import Carousel from '@/components/shared/ui/Carousel';
import FeaturedProducts from './section/FeaturedProducts';
import CategoryShowCase from './section/CategoryShowCase';
import ProjectGallery from './section/ProjectGallery';
import FAQAndCommitments from './section/FAQAndCommitments';
import NewsSection from './section/NewsSection';
import TestimonialSection from './section/TestimonialSection';
import PartnerLogos from './section/PartnerLogos';
import { AssetManagers } from '@/constants/assets';

const HomeScreen = () => {
  return (
    <HomeWrapper>
      <Carousel images={AssetManagers.banners} autoPlay={true} interval={4500} hideButtonCtr={false} height="clamp(360px, 68vh, 660px)"/>
      <FeaturedProducts />
      <CategoryShowCase />
      <ProjectGallery />
      <FAQAndCommitments />
      <NewsSection />
      <TestimonialSection />
      <PartnerLogos />
    </HomeWrapper>
  );
};

export default HomeScreen;
