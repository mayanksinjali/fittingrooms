require('dotenv').config();
const express = require('express');
const cors = require('cors');
const database = require('./services/database');
const customerRoutes = require('./routes/customers');
const roomRoutes = require('./routes/rooms');

const app = express();
const allowedOrigin = process.env.CLIENT_URL || true;
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (req, res) => res.json({ success: true, database: database.getDatabaseMode() }));
app.use('/api/customers', customerRoutes);
app.use('/api/rooms', roomRoutes);
app.post('/api/demo/reset', async (req, res, next) => { try { await database.resetDemo(); res.json({ success: true, message: 'Demo data reset successfully' }); } catch (error) { next(error); } });
app.use((req, res) => res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Endpoint not found.' }));
app.use((error, req, res, next) => { console.error(error); res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Something went wrong on the server.' }); });

const port = process.env.PORT || 5000;
database.connectDatabase().finally(() => app.listen(port, () => console.log(`Fitting Room Queue API listening on port ${port}`)));
