import mongoose from 'mongoose';

const passengerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  contactNumber: { type: String, required: true }
}, { _id: false });

const rideSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driverName: { type: String, required: true },
  contactNumber: { type: String, required: true },
  carModel: { type: String, required: true },
  seatsAvailable: { type: Number, required: true, min: 0 },
  startLocation: { type: String, required: true },
  endLocation: { type: String, required: true },
  licenseImage: { type: String, required: true }, // Base64 Data URL
  startLat: { type: Number, required: true },
  startLon: { type: Number, required: true },
  endLat: { type: Number, required: true },
  endLon: { type: Number, required: true },
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  passengers: [passengerSchema]
}, { timestamps: true });

export default mongoose.model('Ride', rideSchema);
