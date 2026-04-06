# MedMap - Emergency Medical Services Application

MedMap is a comprehensive emergency medical services application that connects users with emergency services, provides medical profile management, and offers location-based emergency assistance.

## Features

### Frontend (React + TypeScript)
- **User Authentication**: Registration and login with JWT tokens
- **Profile Management**: Complete medical profile with personal, medical, and emergency contact information
- **Emergency SOS**: One-tap emergency request with location tracking
- **Real-time Tracking**: Live ambulance and emergency service tracking
- **Medical Information**: Blood type, allergies, medications, and medical conditions
- **Location Services**: GPS integration and address validation
- **Responsive Design**: Mobile-first design with modern UI/UX

### Backend (Node.js + Express + MongoDB)
- **RESTful API**: Complete API for all application features
- **User Management**: Authentication, authorization, and profile management
- **Emergency Services**: Emergency request handling and tracking
- **Location Services**: Google Maps integration for geocoding and nearby services
- **Database**: MongoDB with Mongoose ODM for data persistence
- **Security**: JWT authentication, password hashing, input validation, rate limiting

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Shadcn/ui for UI components
- React Router for navigation
- Context API for state management

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- express-validator for input validation
- Google Maps API integration
- CORS and security middleware

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Google Maps API key
- npm or yarn package manager

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd MedMap
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your configuration
# Add your MongoDB URI, JWT secret, and Google Maps API key
```

**Environment Variables (Backend):**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/medmap
MONGODB_URI_PROD=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/medmap

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Google Maps API
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd user

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your configuration
```

**Environment Variables (Frontend):**
```env
# API Configuration
VITE_API_URL=http://localhost:5000/api

# Google Maps API Key (if needed for frontend)
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

### 4. Start the Application

**Start Backend:**
```bash
cd backend
npm run dev
```

**Start Frontend:**
```bash
cd user
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/verify-token` - Verify JWT token
- `POST /api/auth/logout` - Logout user

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/complete-profile` - Complete user profile
- `PUT /api/users/location` - Update user location
- `DELETE /api/users/account` - Deactivate account
- `GET /api/users/emergency-info` - Get emergency information

### Emergency Services
- `POST /api/emergency/request` - Create emergency request
- `GET /api/emergency/active` - Get active emergencies
- `GET /api/emergency/:id` - Get specific emergency
- `PUT /api/emergency/:id/status` - Update emergency status
- `DELETE /api/emergency/:id` - Cancel emergency
- `GET /api/emergency/history` - Get emergency history
- `GET /api/emergency/nearby` - Get nearby emergencies

### Location Services
- `POST /api/location/geocode` - Geocode address
- `POST /api/location/reverse-geocode` - Reverse geocode
- `GET /api/location/nearby-hospitals` - Find nearby hospitals
- `GET /api/location/route` - Get route between points
- `POST /api/location/current` - Get current location
- `GET /api/location/validate-address` - Validate address

## Database Schema

### User Collection
```javascript
{
  email: String (required, unique),
  password: String (required, hashed),
  firstName: String (required),
  lastName: String (required),
  phone: String,
  dateOfBirth: Date,
  bloodType: String (enum),
  allergies: String,
  medications: String,
  medicalConditions: String,
  emergencyContact: String,
  emergencyPhone: String,
  insuranceProvider: String,
  policyNumber: String,
  address: String,
  city: String,
  state: String,
  zipCode: String,
  location: {
    type: String (enum: 'Point'),
    coordinates: [Number] (longitude, latitude)
  },
  isActive: Boolean,
  isVerified: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Emergency Collection
```javascript
{
  userId: ObjectId (ref: User),
  location: {
    type: String (enum: 'Point'),
    coordinates: [Number] (required),
    address: String,
    city: String,
    state: String,
    zipCode: String
  },
  emergencyType: String (enum),
  patientInfo: {
    name: String,
    age: Number,
    bloodType: String (enum)
  },
  medicalRequirements: {
    needsOxygen: Boolean,
    needsBlood: Boolean
  },
  status: String (enum),
  emergencyResponse: {
    ambulanceId: String,
    driverName: String,
    driverPhone: String,
    eta: Date,
    hospitalDestination: Object
  },
  priority: String (enum),
  createdAt: Date,
  updatedAt: Date
}
```

## Google Maps Integration

The application integrates with Google Maps APIs for:

- **Geocoding**: Convert addresses to coordinates
- **Reverse Geocoding**: Convert coordinates to addresses
- **Places API**: Find nearby hospitals and medical facilities
- **Directions API**: Get routes between locations

### Required Google Maps APIs:
- Geocoding API
- Places API
- Directions API

## Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Stateless token-based authentication
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Configurable CORS settings
- **Security Headers**: Helmet middleware for security headers
- **Request Logging**: Morgan HTTP request logger

## Development

### Running in Development Mode
```bash
# Backend
cd backend
npm run dev

# Frontend
cd user
npm run dev
```

### Testing the API
```bash
# Health check
curl http://localhost:5000/health

# Test endpoints using tools like:
# - Postman
# - Insomnia
# - curl commands
```

## Production Deployment

### Backend Deployment
1. Set `NODE_ENV=production`
2. Use production MongoDB URI
3. Set strong JWT secret
4. Configure proper CORS origins
5. Set up environment variables securely
6. Use PM2 or similar process manager
7. Set up reverse proxy (nginx)
8. Configure SSL/TLS certificates

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to static hosting (Vercel, Netlify, etc.)
3. Configure environment variables
4. Set up custom domain if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add proper error handling
5. Include input validation
6. Write clear commit messages
7. Test all endpoints before submitting
8. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Emergency Services Note

This application is designed to assist with emergency medical services but should not replace direct contact with emergency services (911) in life-threatening situations. Always call emergency services directly for immediate medical assistance.
#   m e d m a p - p r o -  
 