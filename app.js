const express = require('express');
const path = require('path');

// "notes" is a MongoDB collection
module.exports = function createApp(notes) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/api/notes', async (req, res, next) => {
    try {
      res.json(await notes.find().sort({ createdAt: -1 }).toArray());
    } catch (err) { next(err); }
  });

  app.post('/api/notes', async (req, res, next) => {
    try {
      const text = String(req.body.text || '').trim();
      if (!text) return res.status(400).json({ error: 'text is required' });
      const note = { text, createdAt: new Date() };
      await notes.insertOne(note);
      res.status(201).json(note);
    } catch (err) { next(err); }
  });

  return app;
};
