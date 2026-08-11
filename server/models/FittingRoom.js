const mongoose = require('mongoose');

const fittingRoomSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  status: { type: String, enum: ['free', 'occupied', 'cleaning'], default: 'free' },
  currentCustomerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null }
});

module.exports = mongoose.model('FittingRoom', fittingRoomSchema);
