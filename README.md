# Crpton Healthcare - Frontend Application

A modern React + Material-UI healthcare application for managing medical appointments and doctor consultations, integrated with PostgreSQL database.

## 🏗️ Architecture

### Frontend (React + MUI + Supabase)
- **Framework**: React 18 with TypeScript
- **UI Library**: Material-UI (MUI) v5
- **Database**: Supabase (PostgreSQL) with Real-time features
- **State Management**: Zustand
- **Routing**: React Router v6
- **Authentication**: Supabase Auth with JWT
- **Development Server**: Vite

### Database Integration
- **Database**: PostgreSQL on `crpton.com:9734`
- **Database Name**: `crpton_landing`
- **ORM**: Supabase Client with TypeScript
- **Real-time**: Supabase Realtime for live updates
- **Security**: Row Level Security (RLS) enabled

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase account (for connecting to your PostgreSQL database)

### Installation

1. **Clone and install dependencies**:
```bash
git clone <repository-url>
cd crpton-healthcare-frontend
npm install
```

2. **Set up Supabase**:
   - Create a new Supabase project
   - Connect it to your existing PostgreSQL database:
     - Host: `crpton.com`
     - Port: `9734`
     - Database: `crpton_landing`
     - User: `postgres`
   - Get your Supabase URL and anon key

3. **Configure environment variables**:
```bash
# Create .env file in root directory
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Database info (for reference)
DATABASE_HOST=crpton.com
DATABASE_PORT=9734
DATABASE_NAME=crpton_landing

# JWT Configuration
JWT_SECRET=MySuperSecretKey1234567890123456
JWT_ISSUER=YourIssuer
JWT_AUDIENCE=YourAudience
```

4. **Run database migrations**:
```bash
# Apply the schema to your database
# Run the SQL files in supabase/migrations/ in your database
```

5. **Start development server**:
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
├── services/           # Supabase service layer
│   └── supabaseService.ts # Database operations
├── store/              # Zustand state management
│   ├── authStore.ts    # Authentication state
│   ├── doctorStore.ts  # Doctor data state
│   └── appointmentStore.ts # Appointment state
├── lib/                # Configuration
│   └── supabase.ts     # Supabase client setup
├── hooks/              # Custom React hooks
└── types/              # TypeScript type definitions
```

## 🗄️ Database Schema

### Tables
- **users**: User profiles (patients & doctors)
- **doctors**: Doctor-specific information
- **appointments**: Appointment management
- **messages**: Chat system
- **notifications**: System notifications
- **favorites**: Patient favorite doctors

### Security
- Row Level Security (RLS) enabled on all tables
- JWT-based authentication
- Role-based access control

## 🔧 Supabase Integration

### Authentication
```typescript
import { authService } from '../services/supabaseService';

// Login
const user = await authService.signIn(email, password);

// Register
await authService.signUp(email, password, {
  firstName: 'John',
  lastName: 'Doe',
  role: 'patient'
});
```

### Database Operations
```typescript
import { doctorService } from '../services/supabaseService';

// Get doctors with filters
const doctors = await doctorService.getDoctors({
  specialty: 'Cardiology',
  location: 'Riyadh'
});

// Real-time subscriptions
const subscription = messageService.subscribeToMessages(
  userId,
  (newMessage) => {
    console.log('New message:', newMessage);
  }
);
```

## 🎨 Features

### 🏠 Dashboard
- Real-time appointment schedule
- Featured doctors
- Quick booking functionality
- Daily appointment timeline

### 👨‍⚕️ Doctor Management
- Doctor search and filtering
- Specialty-based categorization
- Favorite doctors
- Real-time availability

### 📅 Appointment System
- Create, update, cancel appointments
- Real-time status updates
- Appointment history
- Conflict detection

### 💬 Real-time Messaging
- WhatsApp-like chat interface
- Real-time message delivery
- Message status indicators
- File attachment support

### 🔔 Notifications
- Real-time notifications
- Push notification support
- Notification history
- Custom notification types

### 👤 Profile Management
- User profile editing
- Settings and preferences
- Role-based features
- Avatar management

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Database Migrations

1. **Initial Schema**: `supabase/migrations/001_initial_schema.sql`
2. **Sample Data**: `supabase/migrations/002_sample_data.sql`

Run these SQL files in your PostgreSQL database to set up the schema.

### Real-time Features

The app includes real-time functionality for:
- New messages in chat
- Appointment status changes
- Notification delivery
- Doctor availability updates

## 🔐 Security

- **Row Level Security (RLS)** on all database tables
- **JWT authentication** with Supabase Auth
- **Role-based access control** (patient/doctor)
- **Secure API communication** over HTTPS
- **Input validation** and sanitization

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
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
VITE_ENVIRONMENT=production
```

## 🔗 Database Connection

Your PostgreSQL database on `crpton.com:9734` is connected through Supabase, which provides:

- **Real-time subscriptions**
- **Automatic API generation**
- **Built-in authentication**
- **Row Level Security**
- **Connection pooling**

## 📞 Support

For technical support or questions about the implementation, please refer to:
- Supabase documentation: https://supabase.com/docs
- Material-UI documentation: https://mui.com/
- React documentation: https://react.dev/

## 📄 License

This project is licensed under the MIT License.