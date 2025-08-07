import React, { useState } from 'react';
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
  Grid,
  Paper,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useDoctorStore } from '../../store/doctorStore';
import { useAuthStore } from '../../store/authStore';
import { 
  ArrowLeft,
  Heart,
  MessageCircle,
  Calendar,
  MapPin,
  Clock,
  Star,
  Phone,
  Video,
  Share2,
  MoreHorizontal,
  ThumbsUp,
  MessageSquare,
  Send,
  Award,
  Users,
  Briefcase,
  GraduationCap,
  Stethoscope,
  DollarSign,
  Camera,
  Edit,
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
  const { getDoctorById, toggleFavorite } = useDoctorStore();
  const [activeTab, setActiveTab] = useState(0);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  // Sample doctor data (in real app, this would come from API)
  const doctor = {
    id: '1',
    name: 'Dr. Olivia Turner, M.D.',
    specialty: 'Dermato-Endocrinology',
    avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&dpr=2',
    coverPhoto: 'https://images.pexels.com/photos/4021775/pexels-photo-4021775.jpeg?auto=compress&cs=tinysrgb&w=800&h=300&dpr=2',
    bio: 'Passionate dermatologist specializing in hormonal skin conditions and advanced skincare treatments. Helping patients achieve healthy, glowing skin for over 15 years.',
    location: 'Downtown Medical Center, New York',
    workingHours: 'Mon-Fri: 9:00 AM - 6:00 PM, Sat: 10:00 AM - 2:00 PM',
    phone: '+1 (555) 123-4567',
    email: 'dr.olivia@crpton.com',
    website: 'www.droliviaturner.com',
    rating: 4.9,
    reviewCount: 156,
    patientCount: 1200,
    experience: '15 years',
    education: [
      'MD - Harvard Medical School (2008)',
      'Residency - Johns Hopkins Hospital (2012)',
      'Fellowship - Mayo Clinic Dermatology (2014)'
    ],
    certifications: [
      'Board Certified Dermatologist',
      'American Academy of Dermatology Member',
      'International Society of Dermatology'
    ],
    languages: ['English', 'Spanish', 'French'],
    isFavorite: true,
    isOnline: true,
    followers: 2500,
    following: 180,
  };

  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      content: '🌟 Summer Skincare Tips! 🌟\n\nAs we head into the warmer months, remember to:\n• Use SPF 30+ daily\n• Stay hydrated\n• Gentle cleansing routine\n• Don\'t forget your neck and hands!\n\nYour skin will thank you! ☀️',
      image: 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=2',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      likes: 45,
      comments: 12,
      isLiked: false,
    },
    {
      id: '2',
      content: 'Just completed an amazing workshop on the latest advances in laser therapy! Excited to bring these new techniques to help my patients achieve even better results. 🔬✨',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      likes: 28,
      comments: 8,
      isLiked: true,
    },
    {
      id: '3',
      content: 'Myth Buster Monday! 💡\n\n"Expensive products are always better" - FALSE!\n\nSome of the most effective skincare ingredients are found in affordable products. It\'s about finding what works for YOUR skin type, not the price tag.',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      likes: 67,
      comments: 23,
      isLiked: false,
    },
  ]);

  const services: Service[] = [
    {
      id: '1',
      name: 'General Consultation',
      description: 'Comprehensive skin examination and treatment plan',
      price: 150,
      duration: '45 min',
      category: 'Consultation',
    },
    {
      id: '2',
      name: 'Acne Treatment',
      description: 'Specialized treatment for acne and acne scarring',
      price: 200,
      duration: '60 min',
      category: 'Treatment',
    },
    {
      id: '3',
      name: 'Chemical Peel',
      description: 'Professional chemical peel for skin rejuvenation',
      price: 300,
      duration: '90 min',
      category: 'Cosmetic',
    },
    {
      id: '4',
      name: 'Laser Therapy',
      description: 'Advanced laser treatment for various skin conditions',
      price: 450,
      duration: '75 min',
      category: 'Advanced',
    },
  ];

  const reviews: Review[] = [
    {
      id: '1',
      patientName: 'Sarah Johnson',
      patientAvatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      rating: 5,
      comment: 'Dr. Turner is absolutely amazing! She helped clear my acne completely and gave me confidence back. Highly recommend!',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      verified: true,
    },
    {
      id: '2',
      patientName: 'Michael Chen',
      patientAvatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      rating: 5,
      comment: 'Professional, knowledgeable, and caring. The best dermatologist I\'ve ever been to!',
      date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      verified: true,
    },
    {
      id: '3',
      patientName: 'Emily Rodriguez',
      patientAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
      rating: 4,
      comment: 'Great experience overall. Dr. Turner explained everything clearly and the treatment was effective.',
      date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
      verified: true,
    },
  ];

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { 
            ...post, 
            isLiked: !post.isLiked,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1
          }
        : post
    ));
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
    <Card sx={{ mb: 3, borderRadius: 4, boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" mb={2}>
          <Avatar src={doctor.avatar} sx={{ width: 48, height: 48, mr: 2 }} />
          <Box flex={1}>
            <Typography variant="subtitle1" fontWeight={600}>
              {doctor.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatTimeAgo(post.timestamp)}
            </Typography>
          </Box>
          <IconButton size="small">
            <MoreHorizontal size={20} />
          </IconButton>
        </Box>
        
        <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.6, whiteSpace: 'pre-line' }}>
          {post.content}
        </Typography>
        
        {post.image && (
          <Box
            component="img"
            src={post.image}
            sx={{
              width: '100%',
              borderRadius: 2,
              mb: 2,
              maxHeight: 300,
              objectFit: 'cover',
            }}
          />
        )}
        
        <Divider sx={{ my: 2 }} />
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Button
            startIcon={<ThumbsUp size={18} />}
            onClick={() => handleLikePost(post.id)}
            sx={{
              color: post.isLiked ? '#3B82F6' : '#6B7280',
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
            }}
          >
            {post.likes}
          </Button>
          
          <Button
            startIcon={<MessageSquare size={18} />}
            sx={{
              color: '#6B7280',
              '&:hover': { backgroundColor: 'rgba(107, 114, 128, 0.08)' }
            }}
          >
            {post.comments}
          </Button>
          
          <Button
            startIcon={<Share2 size={18} />}
            sx={{
              color: '#6B7280',
              '&:hover': { backgroundColor: 'rgba(107, 114, 128, 0.08)' }
            }}
          >
            Share
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const ServiceCard = ({ service }: { service: Service }) => (
    <Card sx={{ mb: 2, borderRadius: 3, border: '1px solid rgba(59, 130, 246, 0.1)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
          <Box>
            <Typography variant="h6" fontWeight={600} color="#3B82F6" mb={0.5}>
              {service.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={1}>
              {service.description}
            </Typography>
            <Chip 
              label={service.category} 
              size="small" 
              sx={{ 
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                color: '#3B82F6',
                fontSize: '0.75rem'
              }} 
            />
          </Box>
        </Box>
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" gap={2}>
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
            onClick={() => setShowBookingDialog(true)}
            sx={{
              backgroundColor: '#3B82F6',
              borderRadius: 2,
              textTransform: 'none',
              '&:hover': { backgroundColor: '#2563EB' }
            }}
          >
            Book Now
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const ReviewCard = ({ review }: { review: Review }) => (
    <Card sx={{ mb: 2, borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" gap={2} mb={2}>
          <Avatar src={review.patientAvatar} sx={{ width: 48, height: 48 }} />
          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
              <Typography variant="subtitle2" fontWeight={600}>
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
        
        <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
          {review.comment}
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      background: 'linear-gradient(180deg, #E8F2FF 0%, #F8FAFF 50%, #FFFFFF 100%)',
      minHeight: '100vh',
      pb: 10,
    }}>
      {/* Header */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          backgroundColor: 'transparent',
          color: '#3B82F6',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
          <IconButton 
            onClick={() => navigate('/doctors')}
            sx={{ color: '#3B82F6' }}
          >
            <ArrowLeft size={24} />
          </IconButton>
          
          <Typography variant="h6" fontWeight={600} color="#3B82F6">
            Doctor Profile
          </Typography>
          
          <IconButton sx={{ color: '#3B82F6' }}>
            <Share2 size={24} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 0 }}>
        {/* Cover Photo */}
        <Box
          sx={{
            height: 200,
            borderRadius: '0 0 20px 20px',
            backgroundImage: `url(${doctor.coverPhoto})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
            mb: 4,
          }}
        >
          <IconButton
            sx={{
              position: 'absolute',
              bottom: 16,
              right: 16,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.7)' }
            }}
          >
            <Camera size={20} />
          </IconButton>
        </Box>

        {/* Profile Info */}
        <Box sx={{ mt: -6, position: 'relative', zIndex: 1 }}>
          <Box display="flex" alignItems="end" mb={3} px={2}>
            <Avatar
              src={doctor.avatar}
              sx={{
                width: 120,
                height: 120,
                border: '4px solid white',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                mr: 2,
              }}
            />
            
            <Box flex={1}>
              <Box display="flex" gap={1} mb={2}>
                <Button
                  variant="contained"
                  startIcon={<MessageCircle size={18} />}
                  onClick={() => {
                    if (user?.id) {
                      const chatId = `${user.id}-${doctor.id}`;
                      navigate('/chat', { state: { selectedChat: chatId } });
                    } else {
                      // Show login required message
                      alert('Please login first to start a conversation');
                    }
                  }}
                  sx={{
                    backgroundColor: '#3B82F6',
                    borderRadius: 2,
                    textTransform: 'none',
                    flex: 1,
                    '&:hover': { backgroundColor: '#2563EB' }
                  }}
                >
                  Message
                </Button>
                
                <Button
                  variant="outlined"
                  startIcon={<Calendar size={18} />}
                  onClick={() => setShowBookingDialog(true)}
                  sx={{
                    borderColor: '#3B82F6',
                    color: '#3B82F6',
                    borderRadius: 2,
                    textTransform: 'none',
                    flex: 1,
                    '&:hover': { 
                      borderColor: '#2563EB',
                      backgroundColor: 'rgba(59, 130, 246, 0.05)'
                    }
                  }}
                >
                  Book
                </Button>
                
                <IconButton
                  onClick={() => toggleFavorite(doctor.id)}
                  sx={{
                    backgroundColor: doctor.isFavorite ? 'rgba(239, 68, 68, 0.1)' : 'rgba(156, 163, 175, 0.1)',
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
          </Box>

          {/* Doctor Details */}
          <Box px={2} mb={3}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Typography variant="h5" fontWeight={700} color="#1F2937">
                {doctor.name}
              </Typography>
              {doctor.isOnline && (
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    border: '2px solid white',
                  }}
                />
              )}
            </Box>
            
            <Typography variant="body1" color="#3B82F6" fontWeight={600} mb={1}>
              {doctor.specialty}
            </Typography>
            
            <Typography variant="body2" color="text.secondary" mb={2} sx={{ lineHeight: 1.6 }}>
              {doctor.bio}
            </Typography>

            {/* Stats */}
            <Box display="flex" gap={3} mb={3}>
              <Box textAlign="center">
                <Typography variant="h6" fontWeight={700} color="#3B82F6">
                  {doctor.patientCount.toLocaleString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Patients
                </Typography>
              </Box>
              
              <Box textAlign="center">
                <Typography variant="h6" fontWeight={700} color="#3B82F6">
                  {doctor.followers.toLocaleString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Followers
                </Typography>
              </Box>
              
              <Box textAlign="center">
                <Typography variant="h6" fontWeight={700} color="#3B82F6">
                  {doctor.rating}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Rating
                </Typography>
              </Box>
              
              <Box textAlign="center">
                <Typography variant="h6" fontWeight={700} color="#3B82F6">
                  {doctor.experience}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Experience
                </Typography>
              </Box>
            </Box>

            {/* Contact Info */}
            <Box display="flex" gap={2} mb={3}>
              <Chip
                icon={<MapPin size={16} />}
                label={doctor.location}
                variant="outlined"
                sx={{ borderColor: 'rgba(59, 130, 246, 0.3)', color: '#3B82F6' }}
              />
              <Chip
                icon={<Clock size={16} />}
                label="Available"
                sx={{ backgroundColor: '#10B981', color: 'white' }}
              />
            </Box>
          </Box>

          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs 
              value={activeTab} 
              onChange={(e, newValue) => setActiveTab(newValue)}
              variant="fullWidth"
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 500,
                },
                '& .Mui-selected': {
                  color: '#3B82F6',
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: '#3B82F6',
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
          <Box px={2}>
            {/* Posts Tab */}
            {activeTab === 0 && (
              <Box>
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </Box>
            )}

            {/* About Tab */}
            {activeTab === 1 && (
              <Box>
                <Card sx={{ mb: 3, borderRadius: 4 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={600} mb={2} color="#3B82F6">
                      Professional Information
                    </Typography>
                    
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <GraduationCap size={20} color="#3B82F6" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Education"
                          secondary={doctor.education.join(' • ')}
                        />
                      </ListItem>
                      
                      <ListItem>
                        <ListItemIcon>
                          <Award size={20} color="#3B82F6" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Certifications"
                          secondary={doctor.certifications.join(' • ')}
                        />
                      </ListItem>
                      
                      <ListItem>
                        <ListItemIcon>
                          <Globe size={20} color="#3B82F6" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Languages"
                          secondary={doctor.languages.join(', ')}
                        />
                      </ListItem>
                      
                      <ListItem>
                        <ListItemIcon>
                          <Clock size={20} color="#3B82F6" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Working Hours"
                          secondary={doctor.workingHours}
                        />
                      </ListItem>
                      
                      <ListItem>
                        <ListItemIcon>
                          <Phone size={20} color="#3B82F6" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Phone"
                          secondary={doctor.phone}
                        />
                      </ListItem>
                      
                      <ListItem>
                        <ListItemIcon>
                          <Mail size={20} color="#3B82F6" />
                        </ListItemIcon>
                        <ListItemText
                          primary="Email"
                          secondary={doctor.email}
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
                {services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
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
                    <Typography variant="body2" fontWeight={600}>
                      {doctor.rating} ({doctor.reviewCount} reviews)
                    </Typography>
                  </Box>
                </Box>
                
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </Box>
            )}
          </Box>
        </Box>

        {/* Booking Dialog */}
        <Dialog 
          open={showBookingDialog} 
          onClose={() => setShowBookingDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Typography variant="h6" fontWeight={600}>
              Book Appointment
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Select a service and preferred time to book with {doctor.name}
            </Typography>
            {/* Add booking form here */}
          </DialogContent>
          <DialogActions>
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
          <DialogActions>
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