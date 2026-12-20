import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
const statuses = ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Rejected'];
const emptyCounts = () => Object.fromEntries(statuses.map((status) => [status, 0]));
const normalizeStatus = (status) => status === 'Offer' ? 'Offered' : status;

router.use(requireAuth);

router.get('/stats', async (req, res, next) => {
  try {
    const owner = new mongoose.Types.ObjectId(req.user.id);
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 6);
    const [grouped, daily] = await Promise.all([
      Application.aggregate([{ $match: { user: owner } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Application.aggregate([{ $match: { user: owner, applicationDate: { $gte: start } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$applicationDate' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
    ]);
    const counts = emptyCounts();
    grouped.forEach(({ _id, count }) => { const status = normalizeStatus(_id); if (status in counts) counts[status] += count; });
    const trends = Array.from({ length: 7 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); const key = date.toISOString().slice(0, 10); return { date: key, label: date.toLocaleDateString('en-US', { weekday: 'short' }), count: daily.find((item) => item._id === key)?.count || 0 }; });
    res.json({ success: true, data: { total: Object.values(counts).reduce((sum, count) => sum + count, 0), counts, trends } });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = 'All', sort = 'newest' } = req.query;
    const query = { user: req.user.id };
    if (search.trim()) query.$or = [{ company: { $regex: search.trim(), $options: 'i' } }, { role: { $regex: search.trim(), $options: 'i' } }];
    if (status !== 'All' && statuses.includes(status)) query.status = status === 'Offered' ? { $in: ['Offered', 'Offer'] } : status;
    const applications = await Application.find(query).sort({ applicationDate: sort === 'oldest' ? 1 : -1, createdAt: -1 });
    res.json({ success: true, data: applications.map((application) => { const item = application.toObject(); item.status = normalizeStatus(item.status); return item; }) });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application id' });
    const application = await Application.findOne({ _id: req.params.id, user: req.user.id });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    const data = application.toObject(); data.status = normalizeStatus(data.status); res.json({ success: true, data });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { user, _id, ...data } = req.body;
    const application = await Application.create({ ...data, user: req.user.id });
    res.status(201).json({ success: true, data: application });
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application id' });
    const { user, _id, ...data } = req.body;
    const application = await Application.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, data, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: application });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application id' });
    const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: application });
  } catch (error) { next(error); }
});

export default router;
