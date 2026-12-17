const applicationService = require('../services/application.service');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await applicationService.list(req.user._id, req.validatedQuery);
  res.json({ success: true, data: items, meta });
});

const create = asyncHandler(async (req, res) => {
  const application = await applicationService.create(req.user._id, req.body);
  res.status(201).json({ success: true, data: application });
});

const getOne = asyncHandler(async (req, res) => {
  const application = await applicationService.getById(req.user._id, req.params.id);
  res.json({ success: true, data: application });
});

const update = asyncHandler(async (req, res) => {
  const application = await applicationService.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, data: application });
});

const remove = asyncHandler(async (req, res) => {
  await applicationService.remove(req.user._id, req.params.id);
  res.json({ success: true, data: { id: req.params.id } });
});

const getStats = asyncHandler(async (req, res) => {
  const stats = await applicationService.getStats(req.user._id);
  res.json({ success: true, data: stats });
});

const getFollowUps = asyncHandler(async (req, res) => {
  const followUps = await applicationService.getFollowUps(req.user._id);
  res.json({ success: true, data: followUps });
});

module.exports = { list, create, getOne, update, remove, getStats, getFollowUps };
