const express = require('express');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();

const isProduction = process.env.NODE_ENV === 'production';

// CORS options to allow frontend origins and credentials (cookies)
const allowedOrigins = [
  'https://pas.focusengineeringapp.com',
  'https://tvs-tata-web.pages.dev',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'http://localhost:3000',
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || !isProduction) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({
  limit: '50mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Import your routes
const authRoutes = require('./routes/authRoutes');
const teamRoutes = require('./routes/teamRoutes');
const rackRoutes = require('./routes/rackRoutes');
const exportedRackRoutes = require('./routes/exportedRackRoutes');
const masterdescRoutes = require('./routes/master_routes');
const webHookRouter = require('./routes/webHook');


app.use("/webhook", webHookRouter);
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/racks', rackRoutes);
app.use('/api/exported-racks-snapshot', exportedRackRoutes);
app.use('/api', masterdescRoutes);

app.get('/', (req, res) => {
  res.send('Server is running.');
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI, {
}).then(() => {
  console.log('MongoDB connected');
  app.listen(process.env.PORT || 5000, '0.0.0.0', () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
}).catch((err) => console.error('MongoDB connection error:', err));
