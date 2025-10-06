// Simple test script to verify authentication endpoints
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000';

async function testAuth() {
  console.log('🧪 Testing Pet Care App Authentication...\n');

  try {
    // Test signup
    console.log('1. Testing signup...');
    const signupData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'TestPass123!',
      phone: '1234567890',
      address: '123 Test St'
    };

    const signupResponse = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signupData)
    });

    const signupResult = await signupResponse.json();
    console.log('Signup result:', signupResult);

    if (signupResponse.ok) {
      console.log('✅ Signup successful\n');
    } else {
      console.log('❌ Signup failed\n');
    }

    // Test login
    console.log('2. Testing login...');
    const loginData = {
      email: 'test@example.com',
      password: 'TestPass123!'
    };

    const loginResponse = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    });

    const loginResult = await loginResponse.json();
    console.log('Login result:', loginResult);

    if (loginResponse.ok) {
      console.log('✅ Login successful');
      console.log('User data:', loginResult.user);
      console.log('Token received:', !!loginResult.token);
    } else {
      console.log('❌ Login failed');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testAuth();
