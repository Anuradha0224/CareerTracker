import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Application owner is required'], index: true },
  company: { type: String, required: [true, 'Company name is required'], trim: true, minlength: 2, maxlength: 120 },
  role: { type: String, required: [true, 'Job role is required'], trim: true, minlength: 2, maxlength: 140 },
  location: { type: String, trim: true, default: 'Remote', maxlength: 120 },
  salary: { type: String, trim: true, default: '', maxlength: 80 },
  applicationDate: { type: Date, required: [true, 'Application date is required'] },
  followUpDate: { type: Date, default: null },
  status: { type: String, enum: ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Rejected', 'Offer'], default: 'Applied' },
  notes: { type: String, trim: true, default: '', maxlength: 3000 },
  link: { type: String, trim: true, default: '', maxlength: 500, match: [/^$|^https?:\/\/.+/i, 'Job link must be a valid URL'] }
}, { timestamps: true });

applicationSchema.index({ applicationDate: -1 });
applicationSchema.index({ company: 1, role: 1 });
applicationSchema.index({ status: 1 });

export default mongoose.model('Application', applicationSchema);
