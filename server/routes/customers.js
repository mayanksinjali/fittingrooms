const express = require('express');
const database = require('../services/database');

const router = express.Router();
const estimate = position => Math.max(0, (position - 1) * 5);
const customerResponse = (customer, waiting) => {
  const position = customer.status === 'waiting' ? waiting.findIndex(item => item._id === customer._id) + 1 : 0;
  return { customer, position, estimatedWaitMinutes: estimate(position) };
};

router.post('/', async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    const items = rawItems.map(item => ({ name: typeof item.name === 'string' ? item.name.trim() : '', description: typeof item.description === 'string' ? item.description.trim() : '' }));
    if (!name || name.length > 80) return res.status(400).json({ success: false, error: 'INVALID_NAME', message: 'Please enter a valid name.' });
    if (!items.length || items.some(item => !item.name || item.name.length > 120)) return res.status(400).json({ success: false, error: 'INVALID_ITEMS', message: 'Add at least one clothing item with a name.' });
    const customer = await database.createCustomer({ name, items });
    const waiting = await database.getWaitingCustomers();
    res.status(201).json({ success: true, ...customerResponse(customer, waiting) });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const customers = req.query.status === 'waiting' || !req.query.status ? await database.getWaitingCustomers() : [];
    res.json({ success: true, customers });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const customer = await database.getCustomerById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, error: 'CUSTOMER_NOT_FOUND', message: 'Customer was not found.' });
    const waiting = await database.getWaitingCustomers();
    const response = customerResponse(customer, waiting);
    if (customer.roomId) {
      const rooms = await database.getAllRooms();
      response.room = rooms.find(room => room._id === customer.roomId) || null;
    }
    res.json({ success: true, ...response });
  } catch (error) { next(error); }
});

module.exports = router;
