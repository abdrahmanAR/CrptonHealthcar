# Crpton Healthcare - Frontend Application

A modern React + Material-UI healthcare application for managing medical appointments and doctor consultations.

## 🏗️ Architecture

### Frontend (React + MUI)
- **Framework**: React 18 with TypeScript
- **UI Library**: Material-UI (MUI) v5
- **State Management**: Zustand
- **Routing**: React Router v6
- **HTTP Client**: Native Fetch API with custom service layer
- **Development Server**: Vite

### Backend Integration
- **API**: ASP.NET Core Web API (.NET 8)
- **Database**: PostgreSQL with Entity Framework Core
- **Authentication**: JWT Bearer tokens
- **API Documentation**: Swagger/OpenAPI

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- ASP.NET Core backend running on `https://localhost:5001`

### Installation

1. **Clone and install dependencies**:
```bash
git clone <repository-url>
cd crpton-healthcare-frontend
npm install
```

2. **Configure environment variables**:
```bash
# Create .env file in root directory
REACT_APP_API_URL=https://localhost:5001
REACT_APP_API_TIMEOUT=10000
REACT_APP_ENVIRONMENT=development
```

3. **Start development server**:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
src/
├── components/           # React components organized by feature
│   ├── Account/         # Login, Register forms
│   ├── Appointments/    # Appointment management
│   ├── Chat/           # Doctor-patient messaging
│   ├── Doctors/        # Doctor listings and profiles
│   ├── Home/           # Dashboard and main screens
│   ├── Layout/         # Layout components
│   ├── Notifications/  # Notification management
│   ├── Profile/        # User profile management
│   ├── common/         # Shared/reusable components
│   └── navigation/     # Navigation components
├── services/           # API service layer
│   ├── api.ts          # Base API configuration
│   ├── authService.ts  # Authentication services
│   ├── doctorService.ts # Doctor-related API calls
│   └── appointmentService.ts # Appointment API calls
├── store/              # Zustand state management
│   ├── authStore.ts    # Authentication state
│   ├── doctorStore.ts  # Doctor data state
│   └── appointmentStore.ts # Appointment state
├── hooks/              # Custom React hooks
│   └── useApi.ts       # API interaction hooks
├── theme/              # Material-UI theme configuration
└── types/              # TypeScript type definitions
```

## 🔧 API Integration

### Service Layer Architecture

The application uses a clean service layer architecture:

```typescript
// Example API call
import { doctorService } from '../services/doctorService';

const doctors = await doctorService.getDoctors({
  specialty: 'Cardiology',
  location: 'New York',
  pageNumber: 1,
  pageSize: 10
});
```

### Authentication Flow

```typescript
// Login example
import { authService } from '../services/authService';

const authResponse = await authService.login({
  email: 'user@example.com',
  password: 'password'
});

// Token is automatically stored and included in subsequent requests
```

### Error Handling

The application includes comprehensive error handling:

```typescript
// Automatic error handling with custom hooks
const { data, loading, error, refetch } = useApi(() => 
  doctorService.getFeaturedDoctors()
);

// Manual error handling
try {
  await appointmentService.createAppointment(appointmentData);
} catch (error) {
  console.error('Appointment creation failed:', error.message);
}
```

## 🎨 Features

### 🏠 Dashboard
- Appointment schedule with timeline view
- Featured doctors carousel
- Quick booking functionality
- Daily appointment overview

### 👨‍⚕️ Doctor Management
- Doctor search and filtering
- Specialty-based categorization
- Favorite doctors
- Doctor profiles with reviews

### 📅 Appointment System
- Create, update, cancel appointments
- Real-time appointment status
- Appointment history
- Rescheduling functionality

### 💬 Messaging System
- WhatsApp-like chat interface
- Real-time messaging with doctors
- Message status indicators
- File attachment support

### 🔔 Notifications
- Real-time appointment notifications
- System announcements
- Push notification support
- Notification history

### 👤 Profile Management
- User profile editing
- Settings and preferences
- Account security
- Logout functionality

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Code Quality

- **TypeScript**: Full type safety
- **ESLint**: Code linting and formatting
- **Error Boundaries**: Graceful error handling
- **Loading States**: Comprehensive loading indicators
- **Responsive Design**: Mobile-first approach

### State Management

Using Zustand for clean, simple state management:

```typescript
// Example store usage
const { 
  doctors, 
  isLoading, 
  fetchDoctors, 
  toggleFavorite 
} = useDoctorStore();

useEffect(() => {
  fetchDoctors({ specialty: 'Cardiology' });
}, [fetchDoctors]);
```

## 🔐 Security

- JWT token management with automatic refresh
- Secure API communication over HTTPS
- Input validation and sanitization
- Protected routes with authentication guards
- CORS configuration for cross-origin requests

## 📱 Responsive Design

- Mobile-first responsive design
- Material-UI breakpoints
- Touch-friendly interface
- Optimized for all screen sizes

## 🚀 Deployment

### Production Build

```bash
npm run build
```

### Environment Variables for Production

```bash
REACT_APP_API_URL=https://your-api-domain.com
REACT_APP_API_TIMEOUT=10000
REACT_APP_ENVIRONMENT=production
```

## 🤝 Backend Requirements

The frontend expects the following API endpoints:

### Authentication
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

### Doctors
- `GET /api/doctors`
- `GET /api/doctors/{id}`
- `GET /api/doctors/featured`
- `POST /api/doctors/{id}/favorite`

### Appointments
- `GET /api/appointments`
- `POST /api/appointments`
- `PUT /api/appointments/{id}`
- `DELETE /api/appointments/{id}`

## 📞 Support

For technical support or questions about the frontend implementation, please refer to the API documentation or contact the development team.

## 📄 License

This project is licensed under the MIT License.