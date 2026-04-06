# MedMap Backend API

A Node.js backend API for the MedMap emergency medical services application. This backend provides user authentication, profile management, emergency request handling, and location services with Google Maps integration.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **User Profile Management**: Complete user profiles with medical information
- **Emergency Services**: Emergency request creation, tracking, and management
- **Location Services**: Google Maps integration for geocoding, reverse geocoding, and nearby services
- **Database**: MongoDB with Mongoose ODM
- **Security**: Password hashing, input validation, rate limiting, and CORS protection

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Google Maps API key

## Installation

1. **Clone the repository and navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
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

4. **Start the server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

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
- `PUT /api/users/complete-profile` - Complete user profile with all details
- `PUT /api/users/location` - Update user location
- `DELETE /api/users/account` - Deactivate user account
- `GET /api/users/emergency-info` - Get user emergency information

### Emergency Services

- `POST /api/emergency/request` - Create emergency request
- `GET /api/emergency/active` - Get user's active emergency requests
- `GET /api/emergency/:id` - Get specific emergency request
- `PUT /api/emergency/:id/status` - Update emergency status
- `DELETE /api/emergency/:id` - Cancel emergency request
- `GET /api/emergency/history` - Get user's emergency history
- `GET /api/emergency/nearby` - Get nearby emergency requests

### Location Services

- `POST /api/location/geocode` - Geocode address to coordinates
- `POST /api/location/reverse-geocode` - Reverse geocode coordinates to address
- `GET /api/location/nearby-hospitals` - Find nearby hospitals
- `GET /api/location/route` - Get route between two points
- `POST /api/location/current` - Get current location
- `GET /api/location/validate-address` - Validate and format address

## Database Models

### User Model
```javascript
{
  // Authentication
  email: String (required, unique)
  password: String (required, hashed)
  
  // Personal Information
  firstName: String (required)
  lastName: String (required)
  phone: String
  dateOfBirth: Date
  bloodType: String (enum)
  
  // Medical Information
  allergies: String
  medications: String
  medicalConditions: String
  
  // Emergency Contact
  emergencyContact: String
  emergencyPhone: String
  
  // Insurance Information
  insuranceProvider: String
  policyNumber: String
  
  // Address Information
  address: String
  city: String
  state: String
  zipCode: String
  
  // Location coordinates
  location: {
    type: String (enum: 'Point')
    coordinates: [Number] (longitude, latitude)
  }
}
```

### Emergency Model
```javascript
{
  userId: ObjectId (ref: User)
  location: {
    type: String (enum: 'Point')
    coordinates: [Number] (required)
    address: String
    city: String
    state: String
    zipCode: String
  }
  emergencyType: String (enum)
  patientInfo: {
    name: String
    age: Number
    bloodType: String (enum)
  }
  medicalRequirements: {
    needsOxygen: Boolean
    needsBlood: Boolean
  }
  status: String (enum)
  emergencyResponse: {
    ambulanceId: String
    driverName: String
    driverPhone: String
    eta: Date
    hospitalDestination: Object
  }
}
```

## Google Maps Integration

The backend integrates with Google Maps APIs for:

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
- **Input Validation**: express-validator for request validation
- **Rate Limiting**: Express rate limit middleware
- **CORS Protection**: Configurable CORS settings
- **Helmet**: Security headers middleware
- **Request Logging**: Morgan HTTP request logger

## Error Handling

The API includes comprehensive error handling:

- **Validation Errors**: Detailed validation error messages
- **Authentication Errors**: Proper JWT validation and error responses
- **Database Errors**: Mongoose error handling
- **External API Errors**: Google Maps API error handling
- **Generic Error Handling**: 500 error responses with appropriate messages

## Development

### Running in Development Mode
```bash
npm run dev
```

### Environment Variables
- `NODE_ENV`: Set to 'development' for development mode
- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `GOOGLE_MAPS_API_KEY`: Google Maps API key
- `CORS_ORIGIN`: Allowed CORS origin

### API Testing
You can test the API endpoints using tools like:
- Postman
- Insomnia
- curl commands

### Health Check
```bash
curl http://localhost:5000/health
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use production MongoDB URI
3. Set strong JWT secret
4. Configure proper CORS origins
5. Set up environment variables securely
6. Use PM2 or similar process manager
7. Set up reverse proxy (nginx)
8. Configure SSL/TLS certificates

## Contributing

1. Follow the existing code style
2. Add proper error handling
3. Include input validation
4. Write clear commit messages
5. Test all endpoints before submitting

## License

MIT License - see LICENSE file for details
