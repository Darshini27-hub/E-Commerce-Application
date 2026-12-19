require('dotenv').config();
const checkEnv = require('./config/checkEnv');
const connectDB = require('./config/db');

checkEnv();

const app = require('./app');
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log('Server running on port ' + PORT);
  });
});
