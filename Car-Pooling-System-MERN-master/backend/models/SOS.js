import mongoose from 'mongoose';

const sosSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  username: { type: String, required: true },
  contactNumber: { type: String, required: true },
  lat: { type: Number, required: true },
  lon: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model('SOS', sosSchema);
