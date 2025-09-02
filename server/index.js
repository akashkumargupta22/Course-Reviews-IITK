

require('dotenv').config();
const express = require('express');
const adminRoute = require('./routes/admin');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const Course = require('./models/Course');
const Professor = require('./models/Professor');
const Rating = require('./models/Rating');

const coursesRoute = require('./routes/courses');
const professorsRoute = require('./routes/professors');
const ratingsRoute = require('./routes/ratings');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  allowedHeaders: ['Content-Type', 'x-admin-token', 'Authorization'],
}));
app.use(express.json());
app.use(morgan('dev'));
app.use('/api/admin', adminRoute);
app.use(cookieParser());


// attach models so routes using req.db.* work
app.use((req, _res, next) => {
  req.db = { Course, Professor, Rating };
  next();
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log('Mongo connected');
}).catch(err => {
  console.error('Mongo error', err);
  process.exit(1);
});

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.use('/api/courses', coursesRoute);
app.use('/api/professors', professorsRoute);
app.use('/api/auth', require('./routes/auth'));

const { requireAuth, requireVerifiedStudent } = require('./middleware/auth');
app.use('/api/ratings', requireAuth, requireVerifiedStudent, ratingsRoute);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));