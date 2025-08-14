import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Avatar,
  Button,
  Card,
  CardContent,
  IconButton,
  Chip,
  Rating,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  AppBar,
  Toolbar,
  Tab,
  Tabs,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useDoctorStore } from '../../store/doctorStore';
import { useAuthStore } from '../../store/authStore';
import { apiService } from '../../services/api';
import { 
  ArrowLeft,
  Heart,
  MessageCircle,
  Calendar,
  MapPin,
  Clock,
  Phone,
  Share2,
  MoreHorizontal,
  ThumbsUp,
  MessageSquare,
  Send,
  Award,
  GraduationCap,
  DollarSign,
  Camera,
  Globe,
  Mail,
} from 'lucide-react';

interface Post {
  id: string;
  content: string;
  image?: string;
  timestamp: Date;
  likes: number;
  comments: number;
  isLiked: boolean;
}

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  category: string;
}

interface Review {
  id: string;
  patientName: string;
  patientAvatar: string;
  rating: number;
  comment: string;
  date: Date;
  verified: boolean;
}

export const DoctorProfile: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuthStore();
  const { addToFavorites, removeFromFavorites } = useDoctorStore();
  const [activeTab, setActiveTab] = useState(0);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [doctor, setDoctor] = useState<any | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        if (!id) return;
        const profile = await apiService.getDoctorProfile(id, user?.id);
        const educationStrings: string[] = (profile.education || []).map((e: any) => {
          const years = e.yearFrom && e.yearTo ? ` (${e.yearFrom}-${e.yearTo})` : '';
          const inst = e.institution ? ` - ${e.institution}` : '';
          return `${e.title}${inst}${years}`;
        });
        const certificationStrings: string[] = (profile.certifications || []).map((c: any) => {
          const year = c.year ? ` (${c.year})` : '';
          const auth = c.authority ? ` - ${c.authority}` : '';
          return `${c.name}${auth}${year}`;
        });
        const languageStrings: string[] = (profile.languages || []).map((l: any) => l.level ? `${l.language} (${l.level})` : l.language);
        const workingHoursStr = (profile.workingHours || [])
          .map((w: any) => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][w.dayOfWeek]}: ${w.startTime}-${w.endTime}`)
          .join(', ');

        const transformedDoctor = {
          id: profile.id,
          name: profile.fullName,
          specialty: profile.specialization || 'General Medicine',
          avatar: profile.avatar,
          coverPhoto: profile.coverPhoto,
          bio: profile.bio,
          location: profile.location || `${profile.city || ''}${profile.country ? (profile.city ? ', ' : '') + profile.country : ''}`,
          workingHours: workingHoursStr,
          phone: profile.phone,
          email: profile.email,
          website: profile.website,
          rating: Number((profile.ratingAverage || 0).toFixed(1)),
          reviewCount: profile.reviewCount || 0,
          patientCount: profile.patientCount || 0,
          experience: profile.experience || profile.experienceText || '',
          education: educationStrings,
          certifications: certificationStrings,
          languages: languageStrings,
          isFavorite: !!profile.isFavorite,
          isOnline: !!profile.isOnline,
          followers: profile.followersCount || 0,
          following: profile.followingCount || 0,
        };
        setDoctor(transformedDoctor);

        const svc: Service[] = (profile.services || []).map((s: any) => ({
          id: s.id,
          name: s.name,
          description: s.description || '',
          price: Number(s.price || 0),
          duration: `${s.durationMinutes || 45} min`,
          category: s.category || 'General',
        }));
        setServices(svc);

        const postsResp = await apiService.getDoctorPosts(id, 1, 20);
        const postItems: Post[] = (postsResp.items || []).map((p: any) => ({
          id: p.id,
          content: p.content,
          image: p.imageUrl || undefined,
          timestamp: new Date(p.createdAt),
          likes: p.likesCount || 0,
          comments: p.commentsCount || 0,
          isLiked: false,
        }));
        setPosts(postItems);

        const reviewsResp = await apiService.getDoctorReviews(id, 1, 20);
        const reviewItems: Review[] = (reviewsResp.items || []).map((r: any) => ({
          id: r.id,
          patientName: r.patientName || 'Patient',
          patientAvatar: r.patientAvatar || '',
          rating: r.rating || 0,
          comment: r.comment || '',
          date: new Date(r.createdAt),
          verified: !!r.verified,
        }));
        setReviews(reviewItems);
      } catch (e: any) {
        setError(e?.message || 'Failed to load doctor profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user?.id]);

  const handleLikePost = async (postId: string) => {
    const current = posts.find(p => p.id === postId);
    const wasLiked = !!current?.isLiked;
    setPosts(posts.map(post => post.id === postId ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? Math.max(0, post.likes - 1) : post.likes + 1 } : post));
    try {
      if (!user?.id) return;
      if (wasLiked) await apiService.unlikeDoctorPost(postId, user.id);
      else await apiService.likeDoctorPost(postId, user.id);
    } catch (e) {
      setPosts(posts.map(post => post.id === postId ? { ...post, isLiked: wasLiked, likes: wasLiked ? post.likes + 1 : Math.max(0, post.likes - 1) } : post));
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  const PostCard = ({ post }: { post: Post }) => (
    <Card sx={{ 
      mb: 3, 
      borderRadius: 3, 
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
      border: '1px solid rgba(0, 0, 0, 0.04)'
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" mb={2.5}>
          <Avatar 
            src={doctor?.avatar} 
            sx={{ 
              width: 44, 
              height: 44, 
              mr: 2.5,
              border: '2px solid rgba(59, 130, 246, 0.1)'
            }} 
          />
          <Box flex={1}>
            <Typography variant="subtitle1" fontWeight={600} color="#1F2937">
              {doctor?.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatTimeAgo(post.timestamp)}
            </Typography>
          </Box>
          <IconButton size="small" sx={{ color: 'text.secondary' }}>
            <MoreHorizontal size={18} />
          </IconButton>
        </Box>
        
        <Typography 
          variant="body1" 
          sx={{ 
            mb: 2.5, 
            lineHeight: 1.7, 
            whiteSpace: 'pre-line',
            color: '#374151'
          }}
        >
          {post.content}
        </Typography>
        
        {post.image && (
          <Box
            component="img"
            src={post.image}
            sx={{
              width: '100%',
              borderRadius: 2,
              mb: 2.5,
              maxHeight: 300,
              objectFit: 'cover',
            }}
          />
        )}
        
        <Divider sx={{ my: 2.5 }} />
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Button
            startIcon={<ThumbsUp size={16} />}
            onClick={() => handleLikePost(post.id)}
            size="small"
            sx={{
              color: post.isLiked ? '#3B82F6' : '#6B7280',
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' },
              textTransform: 'none',
              px: 2
            }}
          >
            {post.likes}
          </Button>
          
          <Button
            startIcon={<MessageSquare size={16} />}
            size="small"
            sx={{
              color: '#6B7280',
              '&:hover': { backgroundColor: 'rgba(107, 114, 128, 0.08)' },
              textTransform: 'none',
              px: 2
            }}
          >
            {post.comments}
          </Button>
          
          <Button
            startIcon={<Share2 size={16} />}
            size="small"
            sx={{
              color: '#6B7280',
              '&:hover': { backgroundColor: 'rgba(107, 114, 128, 0.08)' },
              textTransform: 'none',
              px: 2
            }}
          >
            Share
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const ServiceCard = ({ service }: { service: Service }) => (
    <Card sx={{ 
      mb: 2.5, 
      borderRadius: 3, 
      border: '1px solid rgba(59, 130, 246, 0.12)',
      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.06)'
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2.5}>
          <Box flex={1} mr={2}>
            <Typography variant="h6" fontWeight={600} color="#3B82F6" mb={1}>
              {service.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={1.5} sx={{ lineHeight: 1.6 }}>
              {service.description}
            </Typography>
            <Chip 
              label={service.category} 
              size="small" 
              sx={{ 
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                color: '#3B82F6',
                fontSize: '0.75rem',
                height: 24
              }} 
            />
          </Box>
        </Box>
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" gap={2.5}>
            <Box display="flex" alignItems="center" gap={0.5}>
              <DollarSign size={16} color="#10B981" />
              <Typography variant="body2" fontWeight={600} color="#10B981">
                ${service.price}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Clock size={16} color="#6B7280" />
              <Typography variant="body2" color="text.secondary">
                {service.duration}
              </Typography>
            </Box>
          </Box>
          
          <Button
            variant="contained"
            size="small"
            onClick={() => navigate(`/doctors/${id}/book`)}
            sx={{
              backgroundColor: '#3B82F6',
              borderRadius: 2,
              textTransform: 'none',
              px: 2.5,
              '&:hover': { backgroundColor: '#2563EB' }
            }}
          >
            Book 
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const ReviewCard = ({ review }: { review: Review }) => (
    <Card sx={{ 
      mb: 2.5, 
      borderRadius: 3,
      border: '1px solid rgba(0, 0, 0, 0.04)',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)'
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" gap={2.5} mb={2.5}>
          <Avatar 
            src={review.patientAvatar} 
            sx={{ 
              width: 44, 
              height: 44,
              border: '2px solid rgba(59, 130, 246, 0.1)'
            }} 
          />
          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
              <Typography variant="subtitle2" fontWeight={600} color="#1F2937">
                {review.patientName}
              </Typography>
              {review.verified && (
                <Chip 
                  label="Verified" 
                  size="small" 
                  sx={{ 
                    backgroundColor: '#10B981',
                    color: 'white',
                    fontSize: '0.7rem',
                    height: 20
                  }} 
                />
              )}
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Rating value={review.rating} readOnly size="small" />
              <Typography variant="caption" color="text.secondary">
                {formatTimeAgo(review.date)}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <Typography variant="body2" sx={{ lineHeight: 1.6, color: '#374151' }}>
          {review.comment}
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #F8FAFF 0%, #FFFFFF 100%)',
      minHeight: '100vh',
      pb: 6,
    }}>
      {/* Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          color: '#3B82F6',
          borderBottom: '1px solid rgba(59, 130, 246, 0.1)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 3, py: 1.5 }}>
          <IconButton 
            onClick={() => navigate('/doctors')}
            sx={{ 
              color: '#3B82F6',
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
            }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            Doctor Profile
          </Typography>
          
          <IconButton sx={{ 
            color: '#3B82F6',
            '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
          }}>
            <Share2 size={24} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 0 }}>
        {loading && (
          <Box display="flex" justifyContent="center" alignItems="center" py={8}>
            <Typography variant="body1" color="text.secondary">Loading profile...</Typography>
          </Box>
        )}
        
        {error && !loading && (
          <Box display="flex" justifyContent="center" alignItems="center" py={8}>
            <Typography variant="body1" color="error">{error}</Typography>
          </Box>
        )}
        
        {!loading && !error && doctor && (
          <>
            {/* Cover Photo */}
            <Box
              sx={{
                height: 180,
                borderRadius: '0 0 24px 24px',
                backgroundImage: doctor.coverPhoto ? `url(${doctor.coverPhoto})` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
                mb: 5,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              }}
            >
              <IconButton
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  right: 16,
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  color: 'white',
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.6)' }
                }}
              >
                <Camera size={20} />
              </IconButton>
            </Box>
            
            {/* Profile Info */}
            <Box sx={{ mt: -8, position: 'relative', zIndex: 1, px: 3 }}>
              {/* Avatar and Action Buttons */}
              <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
                <Avatar
                  src={doctor.avatar || ''}
                  sx={{
                    width: 140,
                    height: 140,
                    border: '5px solid white',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                    mb: 3,
                  }}
                />
                
                {/* Action Buttons */}
                <Box display="flex" gap={2} mb={3} sx={{ width: '100%', maxWidth: 320 }}>
                  <Button
                    variant="contained"
                    startIcon={<MessageCircle size={18} />}
                    onClick={() => {
                      if (user?.id) {
                        const chatId = `${user.id}-${doctor.id}`;
                        navigate('/chat', { state: { selectedChat: chatId } });
                      } else {
                        alert('Please login first to start a conversation');
                      }
                    }}
                    sx={{
                      backgroundColor: '#3B82F6',
                      borderRadius: 2.5,
                      textTransform: 'none',
                      flex: 1,
                      py: 1.5,
                      fontWeight: 600,
                      '&:hover': { backgroundColor: '#2563EB' }
                    }}
                  >
                    Message
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<Calendar size={18} />}
                    onClick={() => navigate(`/doctors/${id}/book`)}
                    sx={{
                      borderColor: '#3B82F6',
                      color: '#3B82F6',
                      borderRadius: 2.5,
                      textTransform: 'none',
                      flex: 1,
                      py: 1.5,
                      fontWeight: 600,
                      '&:hover': { 
                        borderColor: '#2563EB',
                        backgroundColor: 'rgba(59, 130, 246, 0.05)'
                      }
                    }}
                  >
                    Book
                  </Button>
                  
                  <IconButton
                    onClick={async () => {
                      try {
                        if (!user?.id) {
                          alert('Please login first to manage favorites');
                          return;
                        }
                        if (doctor.isFavorite) {
                          await removeFromFavorites(doctor.id, user.id);
                        } else {
                          await addToFavorites(doctor.id, user.id);
                        }
                        setDoctor({ ...doctor, isFavorite: !doctor.isFavorite });
                      } catch (e) {
                        console.error('Failed to toggle favorite', e);
                      }
                    }}
                    sx={{
                      backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                      border: '2px solid',
                      borderColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                      '&:hover': {
                        backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                      }
                    }}
                  >
                    <Heart
                      size={20}
                      color={doctor.isFavorite ? '#EF4444' : '#9CA3AF'}
                      fill={doctor.isFavorite ? '#EF4444' : 'none'}
                    />
                  </IconButton>
                </Box>
              </Box>

              {/* Doctor Details */}
              <Box textAlign="center" mb={4}>
                <Box display="flex" justifyContent="center" alignItems="center" gap={1} mb={1.5}>
                  <Typography variant="h4" fontWeight={700} color="#1F2937">
                    {doctor.name}
                  </Typography>
                  {doctor.isOnline && (
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: '#10B981',
                        border: '3px solid white',
                        boxShadow: '0 0 0 2px #10B981',
                      }}
                    />
                  )}
                </Box>
                
                <Typography variant="h6" color="#3B82F6" fontWeight={600} mb={2}>
                  {doctor.specialty}
                </Typography>
                
                {doctor.bio && (
                  <Typography variant="body1" color="text.secondary" mb={3} sx={{ 
                    lineHeight: 1.7,
                    maxWidth: 400,
                    mx: 'auto'
                  }}>
                    {doctor.bio}
                  </Typography>
                )}

                {/* Stats Grid */}
                <Box 
                  display="grid" 
                  gridTemplateColumns="repeat(2, 1fr)" 
                  gap={3} 
                  mb={4}
                  sx={{ maxWidth: 400, mx: 'auto' }}
                >
                  <Box textAlign="center" p={2} sx={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: 2 }}>
                    <Typography variant="h5" fontWeight={700} color="#3B82F6">
                      {doctor.patientCount.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      Patients
                    </Typography>
                  </Box>
                  
                  <Box textAlign="center" p={2} sx={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: 2 }}>
                    <Typography variant="h5" fontWeight={700} color="#3B82F6">
                      {doctor.followers.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      Followers
                    </Typography>
                  </Box>
                  
                  <Box textAlign="center" p={2} sx={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: 2 }}>
                    <Typography variant="h5" fontWeight={700} color="#3B82F6">
                      {doctor.rating}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      Rating
                    </Typography>
                  </Box>
                  
                  <Box textAlign="center" p={2} sx={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: 2 }}>
                    <Typography variant="h5" fontWeight={700} color="#3B82F6">
                      {doctor.experience}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      Experience
                    </Typography>
                  </Box>
                </Box>

                {/* Contact Info */}
                <Box display="flex" justifyContent="center" gap={2} mb={4} flexWrap="wrap">
                  <Chip
                    icon={<MapPin size={16} />}
                    label={doctor.location}
                    variant="outlined"
                    sx={{ 
                      borderColor: 'rgba(59, 130, 246, 0.3)', 
                      color: '#3B82F6',
                      backgroundColor: 'rgba(59, 130, 246, 0.05)'
                    }}
                  />
                  <Chip
                    icon={<Clock size={16} />}
                    label="Available"
                    sx={{ 
                      backgroundColor: '#10B981', 
                      color: 'white',
                      fontWeight: 600
                    }}
                  />
                </Box>
              </Box>

              {/* Tabs */}
              <Box sx={{ 
                borderBottom: 2, 
                borderColor: 'rgba(59, 130, 246, 0.1)', 
                mb: 4 
              }}>
                <Tabs 
                  value={activeTab} 
                  onChange={(_e, newValue: number) => setActiveTab(newValue)}
                  variant="fullWidth"
                  sx={{
                    '& .MuiTab-root': {
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      py: 2,
                    },
                    '& .Mui-selected': {
                      color: '#3B82F6',
                    },
                    '& .MuiTabs-indicator': {
                      backgroundColor: '#3B82F6',
                      height: 3,
                      borderRadius: '3px 3px 0 0',
                    },
                  }}
                >
                  <Tab label="Posts" />
                  <Tab label="About" />
                  <Tab label="Services" />
                  <Tab label="Reviews" />
                </Tabs>
              </Box>

              {/* Tab Content */}
              <Box>
                {/* Posts Tab */}
                {activeTab === 0 && (
                  <Box>
                    {posts.length === 0 ? (
                      <Box textAlign="center" py={4}>
                        <Typography variant="body1" color="text.secondary">
                          No posts yet
                        </Typography>
                      </Box>
                    ) : (
                      posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                      ))
                    )}
                  </Box>
                )}

                {/* About Tab */}
                {activeTab === 1 && (
                  <Box>
                    <Card sx={{ 
                      borderRadius: 3,
                      border: '1px solid rgba(59, 130, 246, 0.08)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.06)'
                    }}>
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight={600} mb={3} color="#3B82F6">
                          Professional Information
                        </Typography>
                        
                        <List sx={{ '& .MuiListItem-root': { px: 0, py: 1.5 } }}>
                          <ListItem>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <GraduationCap size={20} color="#3B82F6" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle2" fontWeight={600} color="#1F2937" mb={0.5}>
                                  Education
                                </Typography>
                              }
                              secondary={
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                  {doctor.education.join(' • ')}
                                </Typography>
                              }
                            />
                          </ListItem>
                          
                          <ListItem>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <Award size={20} color="#3B82F6" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle2" fontWeight={600} color="#1F2937" mb={0.5}>
                                  Certifications
                                </Typography>
                              }
                              secondary={
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                  {doctor.certifications.join(' • ')}
                                </Typography>
                              }
                            />
                          </ListItem>
                          
                          <ListItem>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <Globe size={20} color="#3B82F6" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle2" fontWeight={600} color="#1F2937" mb={0.5}>
                                  Languages
                                </Typography>
                              }
                              secondary={
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                  {doctor.languages.join(', ')}
                                </Typography>
                              }
                            />
                          </ListItem>
                          
                          <ListItem>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <Clock size={20} color="#3B82F6" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle2" fontWeight={600} color="#1F2937" mb={0.5}>
                                  Working Hours
                                </Typography>
                              }
                              secondary={
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                  {doctor.workingHours}
                                </Typography>
                              }
                            />
                          </ListItem>
                          
                          <ListItem>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <Phone size={20} color="#3B82F6" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle2" fontWeight={600} color="#1F2937" mb={0.5}>
                                  Phone
                                </Typography>
                              }
                              secondary={
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                  {doctor.phone}
                                </Typography>
                              }
                            />
                          </ListItem>
                          
                          <ListItem>
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <Mail size={20} color="#3B82F6" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle2" fontWeight={600} color="#1F2937" mb={0.5}>
                                  Email
                                </Typography>
                              }
                              secondary={
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                  {doctor.email}
                                </Typography>
                              }
                            />
                          </ListItem>
                        </List>
                      </CardContent>
                    </Card>
                  </Box>
                )}

                {/* Services Tab */}
                {activeTab === 2 && (
                  <Box>
                    <Typography variant="h6" fontWeight={600} mb={3} color="#3B82F6">
                      Services & Pricing
                    </Typography>
                    {services.length === 0 ? (
                      <Box textAlign="center" py={4}>
                        <Typography variant="body1" color="text.secondary">
                          No services available
                        </Typography>
                      </Box>
                    ) : (
                      services.map((service) => (
                        <ServiceCard key={service.id} service={service} />
                      ))
                    )}
                  </Box>
                )}

                {/* Reviews Tab */}
                {activeTab === 3 && (
                  <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                      <Typography variant="h6" fontWeight={600} color="#3B82F6">
                        Patient Reviews
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Rating value={doctor.rating} readOnly size="small" />
                        <Typography variant="body2" fontWeight={600} color="#1F2937">
                          {doctor.rating} ({doctor.reviewCount} reviews)
                        </Typography>
                      </Box>
                    </Box>
                    
                    {reviews.length === 0 ? (
                      <Box textAlign="center" py={4}>
                        <Typography variant="body1" color="text.secondary">
                          No reviews yet
                        </Typography>
                      </Box>
                    ) : (
                      reviews.map((review) => (
                        <ReviewCard key={review.id} review={review} />
                      ))
                    )}
                  </Box>
                )}
              </Box>
            </Box>
          </>
        )}

        {/* Booking Dialog */}
        <Dialog 
          open={showBookingDialog} 
          onClose={() => setShowBookingDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Book Appointment
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Select a service and preferred time to book with {doctor?.name || 'Doctor'}
            </Typography>
            {/* Add booking form here */}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowBookingDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              onClick={() => {
                setShowBookingDialog(false);
                // Handle booking logic
              }}
            >
              Confirm Booking
            </Button>
          </DialogActions>
        </Dialog>

        {/* Message Dialog */}
        <Dialog 
          open={showMessageDialog} 
          onClose={() => setShowMessageDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Send Message
            </Typography>
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              sx={{ mt: 1 }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowMessageDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="contained"
              startIcon={<Send size={16} />}
              onClick={() => {
                setShowMessageDialog(false);
                setNewMessage('');
                navigate('/chat');
              }}
            >
              Send Message
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};