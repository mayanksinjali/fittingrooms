const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const FittingRoom = require('../models/FittingRoom');
const memory = require('../memory/store');

let databaseMode = 'memory';

function serialize(value) {
  if (!value) return null;
  const result = typeof value.toObject === 'function' ? value.toObject() : { ...value };
  if (result._id) result._id = String(result._id);
  if (result.roomId) result.roomId = String(result.roomId);
  if (result.currentCustomerId) result.currentCustomerId = String(result.currentCustomerId);
  return result;
}

function roomWithCustomer(room) {
  const serialized = serialize(room);
  const customer = serialized.currentCustomerId
    ? memory.customers.find(item => item._id === serialized.currentCustomerId)
    : null;
  return { ...serialized, currentCustomer: customer ? serialize(customer) : null };
}

async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    console.log('MongoDB unavailable - using in-memory fallback');
    memory.resetStore();
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    databaseMode = 'mongodb';
    await FittingRoom.bulkWrite(Array.from({ length: 4 }, (_, index) => ({
      updateOne: { filter: { name: `Room ${index + 1}` }, update: { $setOnInsert: { name: `Room ${index + 1}`, status: 'free', currentCustomerId: null } }, upsert: true }
    })));
    console.log('MongoDB connected successfully');
  } catch (error) {
    databaseMode = 'memory';
    console.log('MongoDB unavailable - using in-memory fallback');
    try { await mongoose.disconnect(); } catch (_) { /* fallback is already active */ }
    memory.resetStore();
  }
}

function getDatabaseMode() { return databaseMode; }

async function createCustomer({ name, items }) {
  if (databaseMode === 'mongodb') {
    const count = await Customer.countDocuments();
    return serialize(await Customer.create({ name, items, queueNumber: `Q${String(count + 1).padStart(3, '0')}` }));
  }
  const customer = { _id: memory.randomUUID(), name, items, status: 'waiting', queueNumber: memory.nextQueueNumber(), roomId: null, joinedAt: new Date(), calledAt: null, completedAt: null };
  memory.customers.push(customer);
  return serialize(customer);
}

async function getCustomerById(id) {
  if (databaseMode === 'mongodb') return serialize(await Customer.findById(id));
  return serialize(memory.customers.find(customer => customer._id === id));
}

async function getWaitingCustomers() {
  if (databaseMode === 'mongodb') return (await Customer.find({ status: 'waiting' }).sort({ joinedAt: 1 })).map(serialize);
  return memory.customers.filter(customer => customer.status === 'waiting').sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt)).map(serialize);
}

async function getAllRooms() {
  if (databaseMode === 'mongodb') {
    const roomsList = await FittingRoom.find().sort({ name: 1 });
    const customers = await Customer.find({ status: 'called' });
    return roomsList.map(room => ({ ...serialize(room), currentCustomer: customers.find(customer => String(customer._id) === String(room.currentCustomerId)) ? serialize(customers.find(customer => String(customer._id) === String(room.currentCustomerId))) : null }));
  }
  return memory.rooms.map(roomWithCustomer);
}

async function callNextCustomer() {
  if (databaseMode === 'mongodb') {
    const customer = await Customer.findOneAndUpdate({ status: 'waiting' }, { $set: { status: 'called', calledAt: new Date() } }, { sort: { joinedAt: 1 }, new: true });
    if (!customer) return { error: 'NO_WAITING_CUSTOMERS' };
    const room = await FittingRoom.findOneAndUpdate({ status: 'free' }, { $set: { status: 'occupied', currentCustomerId: customer._id } }, { sort: { name: 1 }, new: true });
    if (!room) {
      await Customer.updateOne({ _id: customer._id }, { $set: { status: 'waiting', calledAt: null } });
      return { error: 'NO_FREE_ROOMS' };
    }
    await Customer.updateOne({ _id: customer._id }, { $set: { roomId: room._id } });
    return { customer: serialize({ ...customer.toObject(), roomId: room._id, status: 'called' }), room: serialize(room) };
  }
  const customer = memory.customers.find(item => item.status === 'waiting');
  if (!customer) return { error: 'NO_WAITING_CUSTOMERS' };
  const room = memory.rooms.find(item => item.status === 'free');
  if (!room) return { error: 'NO_FREE_ROOMS' };
  customer.status = 'called';
  customer.calledAt = new Date();
  customer.roomId = room._id;
  room.status = 'occupied';
  room.currentCustomerId = customer._id;
  return { customer: serialize(customer), room: serialize(room) };
}

async function finishRoom(roomId) {
  if (databaseMode === 'mongodb') {
    const room = await FittingRoom.findById(roomId);
    if (!room) return { error: 'ROOM_NOT_FOUND' };
    if (room.status !== 'occupied' || !room.currentCustomerId) return { error: 'INVALID_ROOM_STATE', message: 'Only an occupied room can be finished.' };
    await Customer.findByIdAndUpdate(room.currentCustomerId, { $set: { status: 'completed', completedAt: new Date() } });
    room.status = 'cleaning';
    await room.save();
    return serialize(room);
  }
  const room = memory.rooms.find(item => item._id === roomId);
  if (!room) return { error: 'ROOM_NOT_FOUND' };
  if (room.status !== 'occupied' || !room.currentCustomerId) return { error: 'INVALID_ROOM_STATE', message: 'Only an occupied room can be finished.' };
  const customer = memory.customers.find(item => item._id === room.currentCustomerId);
  if (customer) { customer.status = 'completed'; customer.completedAt = new Date(); }
  room.status = 'cleaning';
  return serialize(room);
}

async function freeRoom(roomId) {
  if (databaseMode === 'mongodb') {
    const room = await FittingRoom.findById(roomId);
    if (!room) return { error: 'ROOM_NOT_FOUND' };
    if (room.status !== 'cleaning') return { error: 'INVALID_ROOM_STATE', message: 'Only a cleaning room can be marked free.' };
    room.status = 'free'; room.currentCustomerId = null; await room.save(); return serialize(room);
  }
  const room = memory.rooms.find(item => item._id === roomId);
  if (!room) return { error: 'ROOM_NOT_FOUND' };
  if (room.status !== 'cleaning') return { error: 'INVALID_ROOM_STATE', message: 'Only a cleaning room can be marked free.' };
  room.status = 'free'; room.currentCustomerId = null; return serialize(room);
}

async function resetDemo() {
  if (databaseMode === 'mongodb') { await Customer.deleteMany({}); await FittingRoom.deleteMany({}); await connectDatabase(); return; }
  memory.resetStore();
}

module.exports = { connectDatabase, getDatabaseMode, createCustomer, getCustomerById, getWaitingCustomers, getAllRooms, callNextCustomer, finishRoom, freeRoom, resetDemo };
