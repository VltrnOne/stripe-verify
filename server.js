const express = require('express');
const Stripe = require('stripe');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 4242;

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve static files (index.html, styles.css, favicon.svg)
app.use(express.static('.'));

// Payment verification endpoint
app.get('/api/verify', async (req, res) => {
  try {
    const { session_id } = req.query;
    
    if (!session_id) {
      return res.status(400).json({ 
        error: 'session_id is required',
        paid: false 
      });
    }

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    if (session.payment_status === 'paid') {
      // Extract plan information from line items or metadata
      let plan = 'Unknown';
      
      if (session.line_items) {
        const lineItems = await stripe.checkout.sessions.listLineItems(session_id);
        if (lineItems.data.length > 0) {
          const item = lineItems.data[0];
          plan = item.description || item.price?.nickname || 'Unknown';
        }
      }
      
      // Check metadata for plan info
      if (session.metadata && session.metadata.plan) {
        plan = session.metadata.plan;
      }

      res.json({
        paid: true,
        plan: plan,
        session_id: session_id,
        amount_total: session.amount_total,
        currency: session.currency
      });
    } else {
      res.json({
        paid: false,
        session_id: session_id,
        payment_status: session.payment_status
      });
    }
  } catch (error) {
    console.error('Stripe verification error:', error);
    res.status(500).json({
      error: 'Verification failed',
      paid: false,
      message: error.message
    });
  }
});

// Webhook endpoint for real-time updates
app.post('/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      // If no webhook secret, parse JSON directly (less secure)
      event = JSON.parse(req.body);
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    console.log('Payment completed:', session.id, session.payment_status);
    
    // Here you could cache the session or trigger other actions
    // For now, we'll just log it
  }

  res.json({received: true});
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'stripe-verify'
  });
});

// Root endpoint - serve the payment success page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.listen(port, () => {
  console.log(`Stripe verification server running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
  console.log(`Verify endpoint: http://localhost:${port}/api/verify?session_id=cs_...`);
});
