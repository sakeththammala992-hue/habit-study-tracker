const mongoose = require('mongoose');

let cachedPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not set — copy backend/.env.example to .env');
  if (!cachedPromise) {
    cachedPromise = mongoose.connect(uri, { bufferCommands: false }).catch(err => {
      cachedPromise = null;
      throw err;
    });
  }
  await cachedPromise;
  return mongoose.connection;
}

module.exports = connectDB;
