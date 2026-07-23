import express from 'express';
import SOS from '../models/SOS.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Trigger SOS (Protected)
router.post('/', auth, async (req, res) => {
  try {
    const { lat, lon } = req.body;

    if (lat === undefined || lon === undefined) {
      return res.status(400).json({ message: 'Latitude and Longitude are required for SOS' });
    }

    const newSos = new SOS({
      user: req.user._id,
      username: req.user.username,
      contactNumber: req.user.contactNumber,
      lat: parseFloat(lat),
      lon: parseFloat(lon)
    });

    const savedSos = await newSos.save();

    console.warn(`[EMERGENCY SOS] User: ${req.user.username} (${req.user.contactNumber}) triggered SOS at Lat: ${lat}, Lon: ${lon}`);

    res.status(201).json({
      message: 'Emergency SOS received and logged. Notifying authorities.',
      sosDetails: savedSos
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error triggering SOS', error: err.message });
  }
});

export default router;
