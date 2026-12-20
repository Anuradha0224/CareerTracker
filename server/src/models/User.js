import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Full name is required'], trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: [true, 'Email address is required'], unique: true, lowercase: true, trim: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'] },
  password: { type: String, required: [true, 'Password is required'], select: false }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
