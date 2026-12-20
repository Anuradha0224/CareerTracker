import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing. Add it to server/.env before starting CareerTrack.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET is missing or too short. Add a random secret of at least 32 characters to server/.env.');
  }

  mongoose.connection.on('connected', () => console.log('MongoDB Atlas connected successfully'));
  mongoose.connection.on('error', (error) => console.error('MongoDB connection error:', error.message));
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
}
