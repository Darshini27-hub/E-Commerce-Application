const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_URL || '').split(',').map((url) => url.trim().replace(/\/$/, ''));
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '10kb' }));   
app.use(mongoSanitize());                    
if (process.env.NODE_ENV !== 'test'){
  app.use(morgan('dev'));
  app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'ShopEase API is running'
  });
});
}

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'ShopEase API is running' });
});
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use(notFound);
app.use(errorHandler);

module.exports = app;
