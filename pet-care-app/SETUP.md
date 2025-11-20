# Pet Care App - Setup Instructions

## Features Added
- ✅ Modern, attractive login page with gradient background
- ✅ Real-time password strength indicator
- ✅ Password validation (8+ chars, uppercase, lowercase, number, special char)
- ✅ Show/hide password toggle
- ✅ Form validation and error handling
- ✅ Loading states and user feedback
- ✅ JWT authentication
- ✅ Secure password hashing with bcrypt

## Setup Instructions

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd pet-care-app/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   npm start
   ```
   The backend will run on http://localhost:5000

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd pet-care-app/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```
   The frontend will run on http://localhost:3000

## Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (!@#$%^&*(),.?":{}|<>)

## API Endpoints
- `POST /signup` - User registration
- `POST /login` - User authentication

## Database
Make sure MongoDB is running on your system. The app will connect to `mongodb://localhost:27017/petcare` by default.

## Testing the Authentication Flow
1. Go to the signup page
2. Create an account with a strong password
3. Login with your credentials
4. You should be redirected to the home page upon successful login
