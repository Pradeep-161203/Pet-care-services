// Test script to verify backend connectivity
const fetch = require('node-fetch');

async function testBackend() {
  console.log('🧪 Testing Backend Connectivity...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:5000/health');
    const healthData = await healthResponse.json();
    console.log('Health check:', healthData);

    if (healthResponse.ok) {
      console.log('✅ Backend is running\n');
    } else {
      console.log('❌ Backend health check failed\n');
      return;
    }

    // Test admin signup
    console.log('2. Testing admin signup...');
    const signupData = {
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'AdminPass123!'
    };

    const signupResponse = await fetch('http://localhost:5000/admin/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signupData)
    });

    const signupResult = await signupResponse.json();
    console.log('Admin signup result:', signupResult);

    if (signupResponse.ok) {
      console.log('✅ Admin signup successful\n');
    } else {
      console.log('❌ Admin signup failed\n');
    }

    // Test admin login
    console.log('3. Testing admin login...');
    const loginData = {
      email: 'admin@test.com',
      password: 'AdminPass123!'
    };

    const loginResponse = await fetch('http://localhost:5000/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    });

    const loginResult = await loginResponse.json();
    console.log('Admin login result:', loginResult);

    if (loginResponse.ok) {
      console.log('✅ Admin login successful');
      console.log('Admin data:', loginResult.admin);
      console.log('Token received:', !!loginResult.token);
    } else {
      console.log('❌ Admin login failed');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure backend is running: cd pet-care-app/backend && npm start');
    console.log('2. Check if MongoDB is running');
    console.log('3. Verify port 5000 is not blocked');
  }
}

// Run the test
testBackend();
