# 🖥️ Frontend Integration Guide

Complete examples of how to integrate WebAuthn with this backend.

## 📚 Prerequisites

- React or any modern JavaScript framework
- `@simplewebauthn/browser` package
- Understanding of async/await

## 📦 Installation

```bash
npm install @simplewebauthn/browser axios
```

---

## 🔑 Complete Registration Example (React)

### 1. Registration Component

```jsx
import React, { useState } from 'react';
import {
  startRegistration,
  browserSupportsWebauthnAutofill,
} from '@simplewebauthn/browser';
import axios from 'axios';

const RegisterComponent = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [deviceName, setDeviceName] = useState('My Device');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Step 1: Get registration options from backend
      console.log('📋 Getting registration options...');
      const optionsRes = await axios.post(
        'http://localhost:5000/api/auth/register-options',
        { email, name }
      );

      const { options, userID } = optionsRes.data.data;

      // Step 2: Start WebAuthn registration (user performs biometric)
      console.log('🔐 Starting WebAuthn registration...');
      const attResp = await startRegistration(options);

      // Step 3: Verify registration response
      console.log('✅ Verifying registration...');
      const verifyRes = await axios.post(
        'http://localhost:5000/api/auth/register-verify',
        {
          userID,
          deviceName,
          registrationResponse: attResp,
        }
      );

      const { token, user } = verifyRes.data.data;

      // Store JWT token
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));

      setSuccess(true);
      console.log('✅ Registration successful!', user);
    } catch (err) {
      const errorMsg =
        err.response?.data?.error?.message || err.message;
      setError(errorMsg);
      console.error('❌ Registration error:', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-form">
      <h2>Register with WebAuthn</h2>

      {success ? (
        <div className="success-message">
          ✅ Registration successful! Redirecting...
        </div>
      ) : (
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Device Name (optional):</label>
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="iPhone, YubiKey, etc."
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? '⏳ Registering...' : '📱 Register with Biometric'}
          </button>
        </form>
      )}
    </div>
  );
};

export default RegisterComponent;
```

---

## 🔓 Complete Login Example (React)

### 2. Login Component

```jsx
import React, { useState, useEffect } from 'react';
import {
  startAuthentication,
  browserSupportsWebauthn,
} from '@simplewebauthn/browser';
import axios from 'axios';

const LoginComponent = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('email'); // 'email' or 'biometric'
  const [currentIP, setCurrentIP] = useState('');
  const [supportWebAuthn, setSupportWebAuthn] = useState(false);

  useEffect(() => {
    // Check WebAuthn support
    setSupportWebAuthn(browserSupportsWebauthn());

    // Get user's current IP
    const getCurrentIP = async () => {
      try {
        const res = await axios.post(
          'http://localhost:5000/api/auth/login-options',
          { email: 'temp@example.com' } // Dummy request to get IP
        );
        setCurrentIP(res.data.data.clientIP);
      } catch (err) {
        // Ignore error, we're just getting IP
      }
    };

    if (email) {
      getCurrentIP();
    }
  }, [email]);

  const handleGetLoginOptions = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Step 1: Get login options from backend
      console.log('📋 Getting login options...');
      const optionsRes = await axios.post(
        'http://localhost:5000/api/auth/login-options',
        { email }
      );

      const { options, clientIP } = optionsRes.data.data;
      console.log('✓ Your current IP:', clientIP);
      setCurrentIP(clientIP);

      // Step 2: Start WebAuthn authentication (user performs biometric)
      console.log('🔐 Starting WebAuthn authentication...');
      const assertResp = await startAuthentication(options);

      // Step 3: Verify authentication response
      console.log('✅ Verifying authentication...');
      const verifyRes = await axios.post(
        'http://localhost:5000/api/auth/login-verify',
        {
          email,
          authenticationResponse: assertResp,
        }
      );

      const { token, user, clientIP: loginIP } = verifyRes.data.data;

      // Store JWT token
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));

      console.log('✅ Login successful!', user);
      console.log('🌐 Login IP:', loginIP);

      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err) {
      const errorMsg = err.response?.data?.error?.message || err.message;

      // Handle specific errors
      if (
        errorMsg.includes('IP') ||
        errorMsg.includes('whitelisted') ||
        errorMsg.includes('office network')
      ) {
        setError(
          `🚫 Network Access Error: ${errorMsg}\n\nYour IP: ${currentIP}`
        );
      } else if (errorMsg.includes('locked')) {
        setError(
          '🔒 Account is temporarily locked. Try again in 30 minutes.'
        );
      } else {
        setError(errorMsg);
      }

      console.error('❌ Login error:', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!supportWebAuthn) {
    return (
      <div className="error-message">
        ❌ WebAuthn not supported on this device.
        <br />
        Please use a modern browser with biometric support.
      </div>
    );
  }

  return (
    <div className="login-form">
      <h2>Login with WebAuthn</h2>

      {currentIP && (
        <div className="info-box">
          🌐 Your IP: <strong>{currentIP}</strong>
        </div>
      )}

      <form onSubmit={handleGetLoginOptions}>
        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            required
          />
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading || !email}>
          {loading ? '⏳ Authenticating...' : '👆 Login with Biometric'}
        </button>
      </form>

      <div className="info-text">
        <p>
          💡 You'll be prompted to use your biometric (Face ID, fingerprint)
          or security key to login.
        </p>
      </div>
    </div>
  );
};

export default LoginComponent;
```

---

## 👤 User Profile Component

### 3. Profile Management

```jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ProfileComponent = () => {
  const [profile, setProfile] = useState(null);
  const [devices, setDevices] = useState([]);
  const [allowedIPs, setAllowedIPs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIP, setCurrentIP] = useState('');

  // Get auth token from localStorage
  const authToken = localStorage.getItem('authToken');

  useEffect(() => {
    fetchProfile();
    getCurrentIP();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/user/profile',
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      setProfile(res.data.data.user);
      setDevices(res.data.data.devices);
      setAllowedIPs(res.data.data.allowedIPs);
    } catch (err) {
      setError('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentIP = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/user/current-ip',
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      setCurrentIP(res.data.data.currentIP);
    } catch (err) {
      console.error('Failed to get IP');
    }
  };

  const addIPToWhitelist = async () => {
    const label = prompt('Label for this IP (e.g., "Home"):');
    if (!label) return;

    try {
      await axios.post(
        'http://localhost:5000/api/user/add-ip',
        { ip: currentIP, label },
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      alert('✅ IP whitelisted successfully');
      fetchProfile();
    } catch (err) {
      const errorMsg =
        err.response?.data?.error?.message ||
        'Failed to add IP';
      alert(`❌ ${errorMsg}`);
    }
  };

  const removeIP = async (ip) => {
    if (!window.confirm(`Remove IP ${ip}?`)) return;

    try {
      await axios.delete(
        'http://localhost:5000/api/user/remove-ip',
        {
          headers: { Authorization: `Bearer ${authToken}` },
          data: { ip },
        }
      );

      alert('✅ IP removed');
      fetchProfile();
    } catch (err) {
      alert('❌ Failed to remove IP');
    }
  };

  const toggleOnsiteAccess = async (enable) => {
    try {
      const endpoint = enable
        ? 'enable-onsite-access'
        : 'disable-onsite-access';

      await axios.post(
        `http://localhost:5000/api/user/${endpoint}`,
        {},
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      alert(
        enable
          ? '✅ Onsite-only access enabled'
          : '✅ Onsite-only access disabled'
      );
      fetchProfile();
    } catch (err) {
      alert('❌ Failed to update access settings');
    }
  };

  if (loading) return <div>⏳ Loading profile...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="profile-container">
      <h1>👤 User Profile</h1>

      {/* User Information */}
      <section className="profile-section">
        <h2>Account Information</h2>
        <div className="info-grid">
          <div>
            <label>Name:</label>
            <p>{profile?.name}</p>
          </div>
          <div>
            <label>Email:</label>
            <p>{profile?.email}</p>
          </div>
          <div>
            <label>Role:</label>
            <p>{profile?.role}</p>
          </div>
          <div>
            <label>Last Login:</label>
            <p>{profile?.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString() : 'Never'}</p>
          </div>
        </div>
      </section>

      {/* Current IP */}
      <section className="profile-section">
        <h2>🌐 Your Current IP</h2>
        <div className="ip-display">
          <code>{currentIP}</code>
          <button onClick={addIPToWhitelist}>
            ➕ Whitelist This IP
          </button>
        </div>
      </section>

      {/* Registered Devices */}
      <section className="profile-section">
        <h2>🔐 Registered Devices ({devices.length})</h2>
        {devices.length === 0 ? (
          <p>No devices registered</p>
        ) : (
          <div className="devices-list">
            {devices.map((device) => (
              <div key={device.id} className="device-item">
                <h3>{device.deviceName}</h3>
                <p>Registered: {new Date(device.registeredAt).toLocaleDateString()}</p>
                <p>Last Used: {device.lastUsed ? new Date(device.lastUsed).toLocaleDateString() : 'Never'}</p>
                <p>Type: {device.transports?.join(', ') || 'Unknown'}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* IP Whitelist */}
      <section className="profile-section">
        <h2>✅ Whitelisted IPs</h2>
        {allowedIPs.length === 0 ? (
          <p>No IPs whitelisted. All IPs allowed.</p>
        ) : (
          <div className="ips-list">
            {allowedIPs.map((item) => (
              <div key={item.ip} className="ip-item">
                <div>
                  <strong>{item.ip}</strong> - {item.label}
                  <br />
                  <small>Added: {new Date(item.addedAt).toLocaleDateString()}</small>
                </div>
                <button
                  onClick={() => removeIP(item.ip)}
                  className="delete-btn"
                >
                  ❌ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Access Control */}
      <section className="profile-section">
        <h2>🏢 Access Control</h2>
        <div className="access-control">
          <label>
            <input
              type="checkbox"
              checked={profile?.requireOnsiteAccess}
              onChange={(e) =>
                toggleOnsiteAccess(e.target.checked)
              }
            />
            Require Onsite Access Only
          </label>
          <p className="note">
            When enabled, you can only login from the office network
            (192.168.1.0 - 192.168.1.255)
          </p>
        </div>
      </section>

      {/* Logout */}
      <button
        className="logout-btn"
        onClick={() => {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }}
      >
        🚪 Logout
      </button>
    </div>
  );
};

export default ProfileComponent;
```

---

## 🛡️ Protected Route HOC

### 4. Route Protection

```jsx
import React from 'react';
import { Navigate } from 'react-router-dom';

// Higher-Order Component for protected routes
const ProtectedRoute = ({ component: Component }) => {
  const authToken = localStorage.getItem('authToken');

  if (!authToken) {
    return <Navigate to="/login" replace />;
  }

  return <Component />;
};

export default ProtectedRoute;
```

---

## 🔌 API Service Module

### 5. Reusable API Service

```javascript
// services/authService.js
import axios from 'axios';
import {
  startRegistration,
  startAuthentication,
} from '@simplewebauthn/browser';

const API_BASE = 'http://localhost:5000/api';

export const authService = {
  // Registration
  getRegistrationOptions: async (email, name) => {
    const res = await axios.post(
      `${API_BASE}/auth/register-options`,
      { email, name }
    );
    return res.data.data;
  },

  registerDevice: async (userID, registrationResponse, deviceName) => {
    const res = await axios.post(
      `${API_BASE}/auth/register-verify`,
      {
        userID,
        registrationResponse,
        deviceName,
      }
    );
    return res.data.data;
  },

  // Login
  getLoginOptions: async (email) => {
    const res = await axios.post(
      `${API_BASE}/auth/login-options`,
      { email }
    );
    return res.data.data;
  },

  login: async (email, authenticationResponse) => {
    const res = await axios.post(
      `${API_BASE}/auth/login-verify`,
      { email, authenticationResponse }
    );
    return res.data.data;
  },

  // User
  getProfile: async (token) => {
    const res = await axios.get(
      `${API_BASE}/user/profile`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.data.data;
  },

  getCurrentIP: async (token) => {
    const res = await axios.get(
      `${API_BASE}/user/current-ip`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.data.data;
  },

  addIP: async (token, ip, label) => {
    const res = await axios.post(
      `${API_BASE}/user/add-ip`,
      { ip, label },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return res.data.data;
  },

  removeIP: async (token, ip) => {
    const res = await axios.delete(
      `${API_BASE}/user/remove-ip`,
      {
        headers: { Authorization: `Bearer ${token}` },
        data: { ip },
      }
    );
    return res.data.data;
  },
};
```

---

## 📱 Mobile Considerations

### 6. Responsive Design Tips

```jsx
import React from 'react';
import { isMobile, isTablet } from 'react-device-detect';

const ResponsiveLogin = () => {
  return (
    <div className={`login-container ${isMobile ? 'mobile' : 'desktop'}`}>
      {isMobile && (
        <div className="mobile-note">
          💡 Use your device's built-in biometric (Face ID or fingerprint)
        </div>
      )}

      {/* Rest of component */}
    </div>
  );
};

export default ResponsiveLogin;
```

---

## 🧪 Testing

### 7. Test WebAuthn Support

```javascript
// Check WebAuthn support
import {
  browserSupportsWebauthn,
  platformAuthenticatorIsAvailable,
} from '@simplewebauthn/browser';

const checkWebAuthnSupport = async () => {
  console.log('Browser supports WebAuthn:', browserSupportsWebauthn());
  console.log(
    'Platform authenticator available:',
    await platformAuthenticatorIsAvailable()
  );
};

checkWebAuthnSupport();
```

---

## 🚀 Environment Setup

### 8. Frontend Configuration

Create `.env.local` in your React app:

```env
REACT_APP_API_BASE=http://localhost:5000/api
REACT_APP_RP_ID=localhost
REACT_APP_ORIGIN=http://localhost:3000
```

Use in code:

```javascript
const API_BASE = process.env.REACT_APP_API_BASE;
```

---

## 📝 Common Issues & Solutions

### Issue: "NotAllowedError: Permission denied"
**Cause:** User cancelled biometric prompt  
**Solution:** Gracefully handle error and ask user to try again

### Issue: "NotSupportedError: Operation not supported"
**Cause:** Browser doesn't support WebAuthn  
**Solution:** Check browser compatibility, show fallback auth method

### Issue: "SecurityError"
**Cause:** HTTPS required in production  
**Solution:** Use HTTPS in production, localhost allowed for development

### Issue: "IP not whitelisted" on login
**Cause:** User's IP not in whitelist  
**Solution:** User must add IP or ask admin to whitelist

---

## 📚 Resources

- [@simplewebauthn/browser Docs](https://simplewebauthn.dev/)
- [MDN WebAuthn](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API)
- [CANIUSE WebAuthn Support](https://caniuse.com/webauthn)

---

**Frontend Integration Guide v1.0**
