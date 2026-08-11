const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 240, default: '' }
}, { _id: false });

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  items: { type: [itemSchema], validate: items => items.length > 0 },
  status: { type: String, enum: ['waiting', 'called', 'completed', 'cancelled'], default: 'waiting' },
  queueNumber: { type: String, required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'FittingRoom', default: null },
  joinedAt: { type: Date, default: Date.now },
  calledAt: { type: Date, default: null },
  completedAt: { type: Date, default: null }
}, { timestamps: false });

module.exports = mongoose.model('Customer', customerSchema);
