import React, { useState } from 'react';
import axios from 'axios';

export default function RideList({ rides, currentUser, token, onRideEnded, onRideJoined }) {
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState('');

  const handleEndTrip = async (rideId) => {
    setLoadingId(rideId);
    setError('');
    try {
      await axios.put(
        `http://localhost:5000/api/rides/${rideId}/end`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      onRideEnded(rideId);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred ending this trip.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleJoinRide = async (rideId) => {
    setLoadingId(rideId);
    setError('');
    try {
      const response = await axios.put(
        `http://localhost:5000/api/rides/${rideId}/join`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      onRideJoined(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred joining this ride.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="user-list">
      <h2>Registered Car Users</h2>
      {error && <div className="alert-popup alert-danger" style={{ marginBottom: '15px' }}>{error}</div>}

      {rides.length === 0 ? (
        <div className="empty-state">No active rides available right now.</div>
      ) : (
        <ul>
          {rides.map((user) => {
            const isDriver = currentUser && currentUser.id === user.driver;
            const isPassenger = currentUser && currentUser.role === 'passenger';
            const alreadyJoined = currentUser && user.passengers.some(p => p.userId === currentUser.id);

            return (
              <li key={user._id}>
                <div className="user-info">
                  <strong>Name:</strong> {user.driverName}<br />
                  <strong>Contact:</strong> {user.contactNumber}<br />
                  <strong>Car Model:</strong> {user.carModel}<br />
                  <strong>Seats Available:</strong> {user.seatsAvailable}<br />
                  <strong>Start:</strong> {user.startLocation}<br />
                  <strong>End:</strong> {user.endLocation}
                  {user.passengers.length > 0 && (
                    <div style={{ marginTop: '8px', fontSize: '12px', color: '#ffd700' }}>
                      <strong>Passengers:</strong> {user.passengers.map(p => p.username).join(', ')}
                    </div>
                  )}
                </div>
                
                <img src={user.licenseImage} alt="Driving License" className="license-image" />

                <div className="action-buttons">
                  {isDriver && (
                    <button
                      className="btn-trip btn-end"
                      onClick={() => handleEndTrip(user._id)}
                      disabled={loadingId === user._id}
                    >
                      {loadingId === user._id ? 'Ending...' : 'End Trip'}
                    </button>
                  )}

                  {!isDriver && isPassenger && alreadyJoined && (
                    <span className="btn-trip btn-joined">✓ Joined</span>
                  )}

                  {!isDriver && isPassenger && !alreadyJoined && user.seatsAvailable > 0 && (
                    <button
                      className="btn-trip btn-join"
                      onClick={() => handleJoinRide(user._id)}
                      disabled={loadingId === user._id}
                    >
                      {loadingId === user._id ? 'Joining...' : 'Join Ride'}
                    </button>
                  )}

                  {!isDriver && isPassenger && !alreadyJoined && user.seatsAvailable === 0 && (
                    <span className="btn-trip" style={{ background: '#555', color: '#aaa', cursor: 'default' }}>Full</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
