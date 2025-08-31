import mongoose from 'mongoose';

const MONGODB_URI = "mongodb+srv://mern-auth:mern12707@cluster0.cov1vgk.mongodb.net/mernApp?retryWrites=true&w=majority&appName=Cluster0";

export async function connectMongoDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

export { mongoose };