# 🔧 Troubleshooting Guide - Admin Panel

## 🚨 **Network Error Fix**

If you're getting "Network error. Please check your connection and try again", follow these steps:

### **Step 1: Verify Backend is Running**

1. **Open a new terminal/command prompt**
2. **Navigate to backend directory:**
   ```bash
   cd pet-care-app/backend
   ```
3. **Install dependencies (if not done):**
   ```bash
   npm install
   ```
4. **Start the backend server:**
   ```bash
   npm start
   ```
5. **You should see:**
   ```
   ✅ MongoDB connected
   🚀 Server running on http://localhost:5000
   ```

### **Step 2: Test Backend Connection**

1. **Open another terminal**
2. **Navigate to project root:**
   ```bash
   cd pet-care-app
   ```
3. **Run the test script:**
   ```bash
   node test-backend.js
   ```
4. **Expected output:**
   ```
   ✅ Backend is running
   ✅ Admin signup successful
   ✅ Admin login successful
   ```

### **Step 3: Check MongoDB**

1. **Make sure MongoDB is running:**
   - **Windows:** Check if MongoDB service is running in Services
   - **Mac:** `brew services start mongodb-community`
   - **Linux:** `sudo systemctl start mongod`

2. **Test MongoDB connection:**
   ```bash
   mongosh
   ```
   If this works, MongoDB is running.

### **Step 4: Verify Ports**

1. **Backend should run on port 5000**
2. **Frontend should run on port 3000**
3. **Check if ports are available:**
   ```bash
   # Windows
   netstat -an | findstr :5000
   
   # Mac/Linux
   lsof -i :5000
   ```

## 🔑 **Admin Account Creation (No Admin Key Required)**

### **Step 1: Go to Admin Signup**
1. Visit `http://localhost:3000`
2. Click "Admin" button in navigation
3. Click "Create Admin Account"

### **Step 2: Fill the Form**
- **Name:** Your full name
- **Email:** Your admin email (e.g., admin@petcare.com)
- **Password:** Strong password (8+ chars, uppercase, lowercase, numbers, special chars)
- **Confirm Password:** Same as password

### **Step 3: Submit**
- Click "Create Admin Account"
- Should see success message
- Redirected to admin login

### **Step 4: Login**
- Use your admin email and password
- Access the admin dashboard

## 🐛 **Common Issues & Solutions**

### **Issue 1: "Cannot connect to backend"**
**Solution:**
```bash
# Stop all processes
# Then restart backend
cd pet-care-app/backend
npm start
```

### **Issue 2: "MongoDB connection failed"**
**Solution:**
```bash
# Start MongoDB
# Windows: Start MongoDB service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### **Issue 3: "Port 5000 already in use"**
**Solution:**
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>
# Or change port in server.js
```

### **Issue 4: "CORS error"**
**Solution:**
- Backend already has CORS enabled
- Make sure backend is running on port 5000
- Make sure frontend is running on port 3000

## 📊 **Admin Dashboard Features**

Once logged in, you can:

### **Dashboard Overview**
- View total users count
- View total contacts count
- View new contacts count
- See recent user activities

### **User Management**
- View all registered users
- See user details (name, email, phone, pet info)
- Track registration dates

### **Contact Management**
- View all contact form submissions
- Update contact status (new, read, replied, closed)
- Add admin notes
- Delete contacts

### **Activity Tracking**
- Monitor user login/logout
- Track user registrations
- View profile updates
- See booking activities

## 🔍 **Debug Steps**

### **1. Check Browser Console**
- Open browser developer tools (F12)
- Go to Console tab
- Look for any error messages
- Check Network tab for failed requests

### **2. Check Backend Logs**
- Look at terminal where backend is running
- Check for error messages
- Verify database connection

### **3. Test API Endpoints**
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test admin signup
curl -X POST http://localhost:5000/admin/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Admin","email":"test@admin.com","password":"AdminPass123!"}'
```

## ✅ **Success Indicators**

You'll know everything is working when:

1. **Backend terminal shows:**
   ```
   ✅ MongoDB connected
   🚀 Server running on http://localhost:5000
   ```

2. **Admin signup works without errors**

3. **Admin login redirects to dashboard**

4. **Dashboard shows real data (users, contacts, activities)**

## 🆘 **Still Having Issues?**

If you're still getting network errors:

1. **Restart everything:**
   - Stop backend (Ctrl+C)
   - Stop frontend (Ctrl+C)
   - Restart backend: `cd pet-care-app/backend && npm start`
   - Restart frontend: `cd pet-care-app && npm start`

2. **Check firewall/antivirus:**
   - Make sure port 5000 is not blocked
   - Temporarily disable firewall to test

3. **Try different browser:**
   - Test in incognito/private mode
   - Try Chrome, Firefox, or Edge

4. **Clear browser cache:**
   - Hard refresh (Ctrl+Shift+R)
   - Clear browser data

The admin panel should now work without any admin key requirements and with proper database connectivity!
