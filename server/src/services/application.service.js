const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const { STATUSES, CLOSED_STATUSES, FOLLOW_UP_WINDOW_DAYS } = require('../constants/application');

const DAY_MS = 24 * 60 * 60 * 1000;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function list(userId, { status, search, sort, page, limit }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(`${sort} -_id`) // _id tie-breaker keeps pagination stable
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-statusHistory')
      .lean(),
    Application.countDocuments(filter),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

function create(userId, data) {
  return Application.create({ ...data, user: userId });
}

// Scoped by user: another user's application is reported as "not found", not "forbidden".
async function getById(userId, id) {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) throw ApiError.notFound('Application not found');
  return application;
}

async function update(userId, id, data) {
  const application = await getById(userId, id);
  if (data.status && data.status !== application.status) {
    application.statusHistory.push({ status: data.status });
  }
  Object.assign(application, data);
  await application.save();
  return application;
}

async function remove(userId, id) {
  const deleted = await Application.findOneAndDelete({ _id: id, user: userId });
  if (!deleted) throw ApiError.notFound('Application not found');
}

async function getStats(userId) {
  const grouped = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  grouped.forEach(({ _id, count }) => { byStatus[_id] = count; });

  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  // Response rate = applications that got any reply, excluding ones you withdrew.
  const considered = total - byStatus.withdrawn;
  const responded = considered - byStatus.applied;
  const responseRate = considered > 0 ? Math.round((responded / considered) * 100) : 0;

  return { total, byStatus, responseRate };
}

async function getFollowUps(userId, now = new Date()) {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const windowEnd = new Date(startOfToday.getTime() + (FOLLOW_UP_WINDOW_DAYS + 1) * DAY_MS);

  const items = await Application.find({
    user: userId,
    status: { $nin: CLOSED_STATUSES },
    followUpDate: { $ne: null, $lt: windowEnd },
  })
    .sort('followUpDate')
    .select('company role status followUpDate')
    .lean();

  return {
    overdue: items.filter((a) => a.followUpDate < startOfToday),
    upcoming: items.filter((a) => a.followUpDate >= startOfToday),
  };
}

module.exports = { list, create, getById, update, remove, getStats, getFollowUps };
