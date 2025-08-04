# Crpton Healthcare

A comprehensive healthcare application with React frontend and .NET Core backend.

## Project Structure

```
CrptonHealthcare/
├── crpton-landing-api/          # .NET Core Backend API
│   └── crptonAPI/
│       ├── Controllers/         # API Controllers
│       ├── Model/              # Entity Models
│       ├── Dtos/               # Data Transfer Objects
│       ├── Enum/               # Enumerations
│       └── Services/           # Business Logic Services
└── src/                        # React Frontend
    ├── components/             # React Components
    ├── store/                  # Zustand State Management
    ├── services/               # API Services
    └── theme/                  # UI Theme Configuration
```

## Backend API (.NET Core)

### Key Features
- **Appointment Management**: Full CRUD operations for appointments
- **User Authentication**: JWT-based authentication system
- **Role-based Access**: Support for patients and doctors
- **Review System**: Appointment reviews and ratings
- **Status Tracking**: Appointment status management (Pending, Confirmed, Completed, Cancelled)

### API Endpoints

#### Appointments
- `GET /api/Appointment/GetByPatient/{patientId}` - Get all appointments for a patient
- `GET /api/Appointment/GetByPatientAndStatus/{patientId}/{status}` - Get appointments by status
- `GET /api/Appointment/GetById/{id}` - Get specific appointment
- `POST /api/Appointment/Create` - Create new appointment
- `PUT /api/Appointment/Update/{id}` - Update appointment
- `PUT /api/Appointment/Cancel/{id}` - Cancel appointment
- `PUT /api/Appointment/Reschedule/{id}` - Reschedule appointment
- `POST /api/Appointment/AddReview/{id}` - Add review to appointment
- `PUT /api/Appointment/Complete/{id}` - Complete appointment
- `DELETE /api/Appointment/Delete/{id}` - Delete appointment

#### Authentication
- `POST /api/Auth/register` - User registration
- `POST /api/Auth/login` - User login

### Database Models

#### Appointment Model
```csharp
public class Appointment
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public Guid DoctorId { get; set; }
    public DateTime AppointmentDate { get; set; }
    public string AppointmentTime { get; set; }
    public AppointmentStatus Status { get; set; }
    public string? Details { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Duration { get; set; } = "45 minutes";
    
    // Location information
    public string Location { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Room { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    
    // Additional information
    public string? Notes { get; set; }
    public decimal Price { get; set; }
    
    // Completed appointment information
    public int? ReviewRating { get; set; }
    public string? ReviewComment { get; set; }
    public string? CancellationReason { get; set; }
    
    // Navigation properties
    public User Patient { get; set; }
    public User Doctor { get; set; }
}
```

## Frontend (React + TypeScript)

### Key Features
- **Modern UI**: Material-UI components with custom theme
- **State Management**: Zustand for global state
- **Type Safety**: Full TypeScript support
- **Responsive Design**: Mobile-first approach
- **Real-time Updates**: Live appointment status updates

### State Management

#### Appointment Store
```typescript
interface AppointmentState {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  
  // API methods
  fetchAppointments: (patientId: string) => Promise<void>;
  fetchAppointmentsByStatus: (patientId: string, status: string) => Promise<void>;
  createAppointment: (appointmentData: any) => Promise<void>;
  updateAppointment: (id: string, updates: any) => Promise<void>;
  cancelAppointment: (id: string, reason: string) => Promise<void>;
  rescheduleAppointment: (id: string, newDate: string, newTime: string) => Promise<void>;
  addReview: (id: string, rating: number, comment: string) => Promise<void>;
  completeAppointment: (id: string) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  
  // Helper methods
  getUpcomingAppointments: () => Appointment[];
  getCompletedAppointments: () => Appointment[];
  getCancelledAppointments: () => Appointment[];
  clearError: () => void;
}
```

### API Service
Centralized API service for all backend communication:

```typescript
class ApiService {
  // Appointment API calls
  async getAppointments(patientId: string): Promise<Appointment[]>
  async getAppointmentsByStatus(patientId: string, status: string): Promise<Appointment[]>
  async createAppointment(appointmentData: any): Promise<Appointment>
  async updateAppointment(id: string, updates: any): Promise<void>
  async cancelAppointment(id: string, reason: string): Promise<void>
  async rescheduleAppointment(id: string, newDate: string, newTime: string): Promise<void>
  async addReview(id: string, rating: number, comment: string): Promise<void>
  async completeAppointment(id: string): Promise<void>
  async deleteAppointment(id: string): Promise<void>
  
  // Auth API calls
  async register(data: any): Promise<any>
  async login(email: string, password: string): Promise<any>
}
```

## Getting Started

### Prerequisites
- .NET Core 6.0 or later
- Node.js 16.0 or later
- SQL Server or SQLite

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd crpton-landing-api/crptonAPI
   ```

2. Install dependencies:
   ```bash
   dotnet restore
   ```

3. Update database connection string in `appsettings.json`

4. Run database migrations:
   ```bash
   dotnet ef database update
   ```

5. Start the backend server:
   ```bash
   dotnet run
   ```

The API will be available at `http://localhost:5273`

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd src
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173`

## API Integration

The frontend is fully integrated with the backend API. Key integration points:

### Authentication Flow
1. User registers/logs in through the frontend
2. JWT token is stored in localStorage
3. All subsequent API calls include the token in Authorization header

### Appointment Management
1. **Fetching Appointments**: Loads appointments from backend based on user ID and status
2. **Creating Appointments**: Sends appointment data to backend for creation
3. **Updating Appointments**: Real-time updates for rescheduling, cancellation, etc.
4. **Reviews**: Users can add reviews to completed appointments

### Error Handling
- Centralized error handling in API service
- User-friendly error messages displayed in UI
- Automatic retry mechanisms for failed requests

## Features

### Appointment Management
- ✅ View all appointments (Complete, Upcoming, Cancelled)
- ✅ Create new appointments
- ✅ Cancel appointments
- ✅ Reschedule appointments
- ✅ Add reviews to completed appointments
- ✅ Real-time status updates

### User Experience
- ✅ Loading states for all API operations
- ✅ Error handling with user-friendly messages
- ✅ Responsive design for mobile and desktop
- ✅ Modern UI with Material-UI components
- ✅ Tab-based navigation for appointment types

### Backend Integration
- ✅ Full CRUD operations for appointments
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Database persistence
- ✅ RESTful API design

## Development

### Adding New Features
1. **Backend**: Add new endpoints in controllers
2. **Frontend**: Add corresponding methods in API service
3. **State Management**: Update Zustand stores as needed
4. **UI Components**: Create new React components

### Testing
- Backend: Use Postman or similar for API testing
- Frontend: Use browser dev tools for UI testing
- Integration: Test full user flows end-to-end

## Deployment

### Backend Deployment
- Deploy to Azure App Service or similar
- Configure environment variables
- Set up database connection

### Frontend Deployment
- Build for production: `npm run build`
- Deploy to Vercel, Netlify, or similar
- Configure environment variables for API URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
