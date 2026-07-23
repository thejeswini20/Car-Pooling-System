import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './components/Login';
import RideForm from './components/RideForm';
import RideList from './components/RideList';
import MapContainer from './components/MapContainer';
import Chatbot from './components/Chatbot';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [currentUser, setCurrentUser] = useState(null);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sosStatus, setSosStatus] = useState('');

  // Validate active session token on load
  useEffect(() => {
    const verifyUser = async () => {
      if (!token) return;
      try {
        const response = await axios.get('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCurrentUser(response.data);
      } catch (err) {
        console.error('Session verification failed, logging out:', err);
        handleLogout();
      }
    };
    verifyUser();
  }, [token]);

  // Load and poll active rides
  useEffect(() => {
    const fetchRides = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/rides');
        setRides(response.data);
      } catch (err) {
        console.error('Error fetching active rides:', err);
      }
    };

    fetchRides();
    
    // Poll every 10 seconds to keep rides and seats updated live
    const interval = setInterval(fetchRides, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAuthSuccess = (data) => {
    setToken(data.token);
    setCurrentUser(data.user);
    localStorage.setItem('token', data.token);
  };

  const handleLogout = () => {
    setToken('');
    setCurrentUser(null);
    localStorage.removeItem('token');
  };

  const handleSOS = () => {
    setSosStatus('');
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        try {
          await axios.post(
            'http://localhost:5000/api/sos',
            { lat, lon },
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );
          setSosStatus(`🚨 SOS Broadcasted! Coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}. Authorities notified.`);
        } catch (err) {
          console.error(err);
          alert(`SOS Broadcast Local Notification: Lat: ${lat}, Lon: ${lon}. (Backend unreachable)`);
        }
      },
      () => {
        alert('Could not retrieve geolocation for SOS.');
      }
    );
  };

  const handleRideCreated = (newRide) => {
    setRides((prev) => [...prev, newRide]);
  };

  const handleRideEnded = (rideId) => {
    setRides((prev) => prev.filter((r) => r._id !== rideId));
  };

  const handleRideJoined = (updatedRide) => {
    setRides((prev) => prev.map((r) => (r._id === updatedRide._id ? updatedRide : r)));
  };

  return (
    <>
      <div className="road-effect"></div>

      {currentUser && (
        <header className="app-header">
          <div className="brand">LINKRIDE</div>
          <div className="user-badge">
            <span>
              👤 <strong>{currentUser.username}</strong> ({currentUser.role})
            </span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
      )}

      {!currentUser ? (
        <Login onAuthSuccess={handleAuthSuccess} />
      ) : (
        <div className="container">
          <h1>Car Pooling System</h1>
          
          <button className="sos-button" onClick={handleSOS}>
            🚨 Emergency SOS
          </button>

          {sosStatus && (
            <div className="alert-popup" style={{ background: 'rgba(231, 76, 60, 0.2)', color: '#e74c3c', border: '1px solid #e74c3c', marginBottom: '25px' }}>
              {sosStatus}
            </div>
          )}

          {currentUser.role === 'driver' && (
            <RideForm token={token} onRideCreated={handleRideCreated} />
          )}

          <MapContainer rides={rides} />

          <RideList
            rides={rides}
            currentUser={currentUser}
            token={token}
            onRideEnded={handleRideEnded}
            onRideJoined={handleRideJoined}
          />
        </div>
      )}

      <Chatbot />
    </>
  );
}
