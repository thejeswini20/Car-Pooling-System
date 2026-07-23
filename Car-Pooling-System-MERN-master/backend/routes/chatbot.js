import express from 'express';

const router = express.Router();

router.post('/', (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  const responses = {
    'hi': { 
      text: 'Hello! How can I assist you today?', 
      quickReplies: ['What is carpooling?', 'How does it work?', 'How do I register?'] 
    },
    'what is carpooling?': { 
      text: 'Carpooling is a shared travel arrangement where multiple people use a single vehicle to reduce costs and environmental impact.' 
    },
    'how does it work?': { 
      text: 'Carpooling works by connecting drivers with passengers who have similar routes. You can register as a driver or passenger and share the journey.' 
    },
    'how do i register?': { 
      text: 'To register, fill out the car registration form in our app with your details and start offering or booking rides!' 
    },
    'help': { 
      text: 'Here are some commands: "book ride", "cancel ride", "check status"',
      quickReplies: ['Book ride', 'Cancel ride', 'Check status']
    },
    'book ride': { 
      text: 'Please use the registration form on the main dashboard to register your vehicle as a driver, or click "Join Ride" on any active ride as a passenger.' 
    },
    'cancel ride': {
      text: 'To cancel or end a trip you registered, use the "End Trip" button in the Registered Car Users list.'
    },
    'check status': {
      text: 'Active rides and their routes are shown live on the interactive map on your dashboard.'
    },
    'default': { 
      text: "I'm sorry, I didn't quite get that. Could you please rephrase, or choose one of the options?",
      quickReplies: ['What is carpooling?', 'How does it work?', 'Help']
    }
  };

  const responseKey = message.toLowerCase().trim();
  const botReply = responses[responseKey] || responses['default'];

  res.json(botReply);
});

export default router;
