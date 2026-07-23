import express from 'express';
import Ride from '../models/Ride.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Register a new ride (Driver action)
router.post('/', auth, async (req, res) => {
  try {
    const {
      carModel,
      seatsAvailable,
      startLocation,
      endLocation,
      licenseImage,
      startLat,
      startLon,
      endLat,
      endLon
    } = req.body;

    if (!carModel || !seatsAvailable || !startLocation || !endLocation || !licenseImage || 
        startLat === undefined || startLon === undefined || endLat === undefined || endLon === undefined) {
      return res.status(400).json({ message: 'Please enter all required ride fields and locations' });
    }

    const newRide = new Ride({
      driver: req.user._id,
      driverName: req.user.username,
      contactNumber: req.user.contactNumber,
      carModel,
      seatsAvailable: parseInt(seatsAvailable),
      startLocation,
      endLocation,
      licenseImage,
      startLat: parseFloat(startLat),
      startLon: parseFloat(startLon),
      endLat: parseFloat(endLat),
      endLon: parseFloat(endLon)
    });

    const savedRide = await newRide.save();
    res.status(201).json(savedRide);
  } catch (err) {
    res.status(500).json({ message: 'Server error during ride registration', error: err.message });
  }
});

// Get all active rides
router.get('/', async (req, res) => {
  try {
    const activeRides = await Ride.find({ status: 'active' });
    res.json(activeRides);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving rides', error: err.message });
  }
});

// Join a ride (Passenger action)
router.put('/:id/join', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.id || req.params.id);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (ride.status !== 'active') {
      return res.status(400).json({ message: 'This ride has already ended' });
    }

    if (ride.seatsAvailable <= 0) {
      return res.status(400).json({ message: 'No seats available on this ride' });
    }

    // Check if the current user is the driver
    if (ride.driver.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot join your own ride as a passenger' });
    }

    // Check if user is already a passenger
    const alreadyPassenger = ride.passengers.some(
      p => p.userId.toString() === req.user._id.toString()
    );
    if (alreadyPassenger) {
      return res.status(400).json({ message: 'You have already joined this ride' });
    }

    // Decrement seats and add user to passenger list
    ride.seatsAvailable -= 1;
    ride.passengers.push({
      userId: req.user._id,
      username: req.user.username,
      contactNumber: req.user.contactNumber
    });

    const updatedRide = await ride.save();
    res.json(updatedRide);
  } catch (err) {
    res.status(500).json({ message: 'Server error during join action', error: err.message });
  }
});

// End a ride (Driver action)
router.put('/:id/end', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.id || req.params.id);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Ensure the requester is the driver of this ride
    if (ride.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to end this ride. Only the driver can end it.' });
    }

    ride.status = 'completed';
    const updatedRide = await ride.save();
    res.json(updatedRide);
  } catch (err) {
    res.status(500).json({ message: 'Server error ending the ride', error: err.message });
  }
});

export default router;
