import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { Box, Card, CardMedia } from '@mui/material';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface ImageCarouselProps {
  images: string[];
  height?: number;
  autoplay?: boolean;
  navigation?: boolean;
  pagination?: boolean;
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  height = 300,
  autoplay = true,
  navigation = true,
  pagination = true,
}) => {
  return (
    <Box sx={{ width: '100%', height }}>
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={10}
        slidesPerView={1}
        navigation={navigation}
        pagination={pagination ? { clickable: true } : false}
        autoplay={autoplay ? { delay: 3000, disableOnInteraction: false } : false}
        style={{ height: '100%' }}
      >
        {images.map((image, index) => (
          <SwiperSlide key={index}>
            <Card sx={{ height: '100%', borderRadius: 3 }}>
              <CardMedia
                component="img"
                height="100%"
                image={image}
                alt={`Slide ${index + 1}`}
                sx={{ objectFit: 'cover' }}
              />
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};