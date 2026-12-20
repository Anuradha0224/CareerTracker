import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Application from './models/Application.js';
import User from './models/User.js';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') });
const today = new Date();
const daysAgo = (days) => new Date(today.getTime() - days * 86400000);
const seed = [
  { company: 'Vercel', role: 'Senior Frontend Engineer', location: 'Remote', salary: '$165k - $190k', applicationDate: daysAgo(1), followUpDate: daysAgo(-5), status: 'Interview', notes: 'Technical round scheduled with the platform team.', link: 'https://vercel.com/careers' },
  { company: 'Linear', role: 'Product Engineer', location: 'San Francisco / Remote', salary: '$150k - $180k', applicationDate: daysAgo(3), followUpDate: daysAgo(-2), status: 'Shortlisted', notes: 'Strong product-led engineering culture.', link: 'https://linear.app/careers' },
  { company: 'Notion', role: 'Full Stack Engineer', location: 'New York / Remote', salary: '$145k - $175k', applicationDate: daysAgo(7), status: 'Applied', notes: 'Applied through careers page.', link: 'https://www.notion.so/careers' },
  { company: 'Stripe', role: 'Software Engineer, Payments', location: 'Remote - US', salary: '$170k - $205k', applicationDate: daysAgo(12), followUpDate: daysAgo(-1), status: 'Offered', notes: 'Offer received. Reviewing package.', link: 'https://stripe.com/jobs' },
  { company: 'Figma', role: 'Frontend Engineer', location: 'San Francisco', salary: '$155k - $185k', applicationDate: daysAgo(18), status: 'Rejected', notes: 'Keep in touch for future opportunities.', link: 'https://www.figma.com/careers/' }
];

try {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing. Add it to server/.env before seeding.');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Add it to server/.env before seeding.');
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.SEED_USER_EMAIL;
  const password = process.env.SEED_USER_PASSWORD;
  if (!email || !password) throw new Error('Set SEED_USER_EMAIL and SEED_USER_PASSWORD in server/.env before running the seed script.');
  const user = await User.findOneAndUpdate({ email: email.toLowerCase() }, { name: 'CareerTrack User', email: email.toLowerCase(), password: await bcrypt.hash(password, 12) }, { upsert: true, new: true, setDefaultsOnInsert: true });
  await Application.deleteMany({ user: user._id });
  await Application.insertMany(seed.map((application) => ({ ...application, user: user._id })));
  console.log('Seeded CareerTrack applications in MongoDB Atlas');
  await mongoose.disconnect();
} catch (error) { console.error(error.message); process.exit(1); }
