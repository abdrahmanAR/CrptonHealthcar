import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { Box, Card, CardContent, Avatar, Typography, Button, Rating } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  rating: number;
  location: string;
  price: number;
  isFavorite?: boolean;
}

interface DoctorCarouselProps {
  doctors: Doctor[];
  title?: string;
}

export const DoctorCarousel: React.FC<DoctorCarouselProps> = ({
  doctors,
  title = "Featured Doctors"
}) => {
  const navigate = useNavigate();

  return (
    <Box sx={{ mb: 4 }}>
      {title && (
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          {title}
        </Typography>
      )}
      
      <Swiper
        modules={[Navigation, Pagination]}
        spaceBetween={16}
        slidesPerView={1.2}
        navigation
        pagination={{ clickable: true }}
        breakpoints={{
          640: {
            slidesPerView: 2,
          },
          768: {
            slidesPerView: 2.5,
          },
        }}
      >
        {doctors.map((doctor) => (
          <SwiperSlide key={doctor.id}>
            <Card 
              sx={{ 
                borderRadius: 4,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
                }
              }}
              onClick={() => navigate(`/doctors/${doctor.id}`)}
            >
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" flexDirection="column" alignItems="center" textAlign="center">
                  <Avatar 
                    src={doctor.avatar} 
                    sx={{ 
                      width: 80, 
                      height: 80,
                      mb: 2,
                      border: '3px solid white',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                    }}
                  />
                  
                  <Typography variant="h6" fontWeight={600} color="#3B82F6" sx={{ mb: 0.5 }}>
                    {doctor.name}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {doctor.specialty}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                    <MapPin size={14} color="#6B7280" />
                    <Typography variant="caption" color="text.secondary">
                      {doctor.location}
                    </Typography>
                  </Box>
                  
                  <Rating value={doctor.rating} readOnly size="small" sx={{ mb: 2 }} />
                  
                  <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" mb={2}>
                    <Typography variant="h6" color="#10B981" fontWeight={600}>
                      ${doctor.price}
                    </Typography>
                    
                    <Heart 
                      size={20} 
                      color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                      fill={doctor.isFavorite ? '#EF4444' : 'none'}
                    />
                  </Box>
                  
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/doctors/${doctor.id}/book`);
                    }}
                    sx={{
                      backgroundColor: '#3B82F6',
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 500,
                      '&:hover': { backgroundColor: '#2563EB' }
                    }}
                  >
                    Book Now
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};