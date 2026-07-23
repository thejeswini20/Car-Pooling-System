import React, { useState } from 'react';
import axios from 'axios';

export default function RideForm({ token, onRideCreated }) {
  const [carModel, setCarModel] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [licenseImage, setLicenseImage] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setLicenseImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!licenseImage) {
      setMessage({ text: 'Please upload your driving license.', type: 'danger' });
      return;
    }

    setLoading(true);

    try {
      // 1. Fetch geocoding coordinates for start and end locations
      const [startRes, endRes] = await Promise.all([
        axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(startLocation)}`),
        axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endLocation)}`)
      ]);

      const startData = startRes.data;
      const endData = endRes.data;

      if (startData.length === 0 || endData.length === 0) {
        setMessage({ text: 'Could not find start or end location coordinates. Please try a different query.', type: 'danger' });
        setLoading(false);
        return;
      }

      const startLat = startData[0].lat;
      const startLon = startData[0].lon;
      const endLat = endData[0].lat;
      const endLon = endData[0].lon;

      // 2. Register the ride via Backend API
      const response = await axios.post(
        'http://localhost:5000/api/rides',
        {
          carModel,
          seatsAvailable: parseInt(seatsAvailable),
          startLocation,
          endLocation,
          licenseImage,
          startLat,
          startLon,
          endLat,
          endLon
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setMessage({ text: 'Car Registered and Engine Started!', type: 'success' });
      
      // Reset Form State
      setCarModel('');
      setSeatsAvailable('');
      setStartLocation('');
      setEndLocation('');
      setLicenseImage('');
      setFileName('');

      // Notify parent list
      onRideCreated(response.data);
    } catch (err) {
      console.error(err);
      setMessage({
        text: err.response?.data?.message || 'Error occurred while registering your car.',
        type: 'danger'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '40px' }}>
      <h2 className="form-section-title">Register Your Car</h2>
      
      {message.text && (
        <div className={`alert-popup ${message.type === 'danger' ? 'alert-danger' : ''}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} id="carForm">
        <div className="form-row">
          <input
            type="text"
            placeholder="Car Model"
            value={carModel}
            onChange={(e) => setCarModel(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Seats Available"
            value={seatsAvailable}
            onChange={(e) => setSeatsAvailable(e.target.value)}
            min="1"
            required
          />
        </div>
        
        <div className="form-row">
          <input
            type="text"
            placeholder="Start Location"
            value={startLocation}
            onChange={(e) => setStartLocation(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="End Location"
            value={endLocation}
            onChange={(e) => setEndLocation(e.target.value)}
            required
          />
        </div>

        <div className="file-input-wrapper">
          <label className="file-input-label">
            {fileName ? `📄 ${fileName}` : '📁 Upload Driving License'}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            required
          />
        </div>

        <button type="submit" className="register-btn" disabled={loading}>
          {loading ? 'Registering...' : 'Register Car'}
        </button>
      </form>
    </div>
  );
}
