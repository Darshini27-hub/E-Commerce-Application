function checkEnv() {
  const needed = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];
  const missing = needed.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.log('Missing environment variables: ' + missing.join(', '));
    console.log('Please create the .env file (see .env.example)');
    process.exit(1);
  }
}

module.exports = checkEnv;
