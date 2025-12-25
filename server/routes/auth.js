import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const user = new User({ name, email, password });
    await user.save();
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, theme: user.theme, settings: user.settings } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/me', auth, async (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, theme: req.user.theme, settings: req.user.settings, aiApiKey: req.user.aiApiKey ? '***' : '' } });
});

router.put('/settings', auth, async (req, res) => {
  try {
    const { theme, settings, aiApiKey } = req.body;
    const updateData = {};
    if (theme) updateData.theme = theme;
    if (settings) updateData.settings = { ...req.user.settings, ...settings };
    if (aiApiKey !== undefined) updateData.aiApiKey = aiApiKey;
    const user = await User.findByIdAndUpdate(req.userId, updateData, { new: true });
    res.json({ user: { id: user._id, name: user.name, email: user.email, theme: user.theme, settings: user.settings } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
