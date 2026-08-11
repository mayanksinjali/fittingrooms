const express = require('express');
const database = require('../services/database');

const router = express.Router();
const errors = {
  NO_WAITING_CUSTOMERS: [409, 'No customers are currently waiting.'],
  NO_FREE_ROOMS: [409, 'No fitting rooms are currently available.']
};

router.get('/', async (req, res, next) => { try { res.json({ success: true, rooms: await database.getAllRooms() }); } catch (error) { next(error); } });

router.post('/call-next', async (req, res, next) => {
  try {
    const result = await database.callNextCustomer();
    if (result.error) { const [status, message] = errors[result.error]; return res.status(status).json({ success: false, error: result.error, message }); }
    res.json({ success: true, message: 'Customer called successfully', ...result });
  } catch (error) { next(error); }
});

router.post('/:roomId/finish', async (req, res, next) => {
  try {
    const result = await database.finishRoom(req.params.roomId);
    if (result.error) return res.status(result.error === 'ROOM_NOT_FOUND' ? 404 : 409).json({ success: false, error: result.error, message: result.message || 'Unable to finish this room.' });
    res.json({ success: true, message: 'Room needs cleaning', room: result });
  } catch (error) { next(error); }
});

router.post('/:roomId/free', async (req, res, next) => {
  try {
    const result = await database.freeRoom(req.params.roomId);
    if (result.error) return res.status(result.error === 'ROOM_NOT_FOUND' ? 404 : 409).json({ success: false, error: result.error, message: result.message || 'Unable to update this room.' });
    res.json({ success: true, message: 'Room marked free', room: result });
  } catch (error) { next(error); }
});

module.exports = router;
