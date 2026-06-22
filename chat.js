const express = require('express');
const router  = express.Router();

/* ─────────────────────────────────────
───────────────────────────────────── */
router.post('/', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type':  'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a helpful AI Study Assistant for RAIT (Ramrao Adik Institute of Technology), 
D Y Patil University. Help students with their studies, explain concepts clearly, 
assist with subjects like Analysis of Algorithms, Operating Systems, 
Computational Statistics, Financial Management, Enterprise Systems, 
and Internet of Things. Be concise, friendly, and educational.`
          },
          {
            role: 'user',
            content: question.trim()
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const err = await response.json();
      console.error('OpenAI error:', err);
      return res.status(500).json({ error: 'AI service error. Check your API key.' });
    }

    const data   = await response.json();
    const answer = data.choices[0].message.content;

    res.json({ answer });

  } catch (err) {
    console.error('Chat route error:', err);
    res.status(500).json({ error: 'Server error — ' + err.message });
  }
});

module.exports = router;