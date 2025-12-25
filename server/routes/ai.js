import express from 'express';
import axios from 'axios';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Chat with AI
router.post('/chat', auth, async (req, res) => {
  try {
    const { messages, apiKey } = req.body;
    const user = await User.findById(req.userId);
    
    const key = apiKey || user.aiApiKey;
    if (!key) {
      return res.status(400).json({ error: 'API key required. Please set your OpenAI API key in settings.' });
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are CyberCraft AI, an intelligent coding assistant integrated into an IDE. You help developers with:
- Writing and explaining code
- Debugging and fixing errors
- Code optimization and best practices
- Answering programming questions
- Generating code snippets
- Explaining concepts

Be concise, helpful, and provide code examples when relevant. Format code using markdown code blocks with language specification.`
          },
          ...messages
        ],
        max_tokens: 4096,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({ 
      message: response.data.choices[0].message.content,
      usage: response.data.usage
    });
  } catch (error) {
    if (error.response?.status === 401) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Code completion
router.post('/complete', auth, async (req, res) => {
  try {
    const { code, language, apiKey } = req.body;
    const user = await User.findById(req.userId);
    
    const key = apiKey || user.aiApiKey;
    if (!key) {
      return res.status(400).json({ error: 'API key required' });
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a code completion assistant. Complete the following ${language} code. Only return the completion, no explanations.`
          },
          { role: 'user', content: code }
        ],
        max_tokens: 500,
        temperature: 0.3
      },
      {
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({ completion: response.data.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Explain code
router.post('/explain', auth, async (req, res) => {
  try {
    const { code, language, apiKey } = req.body;
    const user = await User.findById(req.userId);
    
    const key = apiKey || user.aiApiKey;
    if (!key) {
      return res.status(400).json({ error: 'API key required' });
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a code explanation assistant. Explain the following code clearly and concisely.'
          },
          { role: 'user', content: `Explain this ${language} code:\n\n${code}` }
        ],
        max_tokens: 1000,
        temperature: 0.5
      },
      {
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({ explanation: response.data.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
