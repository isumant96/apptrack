const Joi = require('joi');
const { STATUSES, JOB_TYPES, SORT_OPTIONS } = require('../constants/application');

const fields = {
  company: Joi.string().trim().max(100),
  role: Joi.string().trim().max(100),
  status: Joi.string().valid(...STATUSES),
  location: Joi.string().trim().max(100).allow(''),
  jobType: Joi.string().valid(...JOB_TYPES),
  jobUrl: Joi.string().trim().uri({ scheme: ['http', 'https'] }).allow(''),
  salary: Joi.string().trim().max(50).allow(''),
  appliedDate: Joi.date().max('now').messages({ 'date.max': 'appliedDate cannot be in the future' }),
  followUpDate: Joi.date().allow(null),
  notes: Joi.string().max(2000).allow(''),
};

const createApplication = Joi.object({
  ...fields,
  company: fields.company.required(),
  role: fields.role.required(),
});

// PATCH: every field optional, but at least one must be sent.
const updateApplication = Joi.object(fields).min(1);

const listQuery = Joi.object({
  status: Joi.string().valid(...STATUSES),
  search: Joi.string().trim().max(100).allow(''),
  sort: Joi.string().valid(...SORT_OPTIONS).default('-appliedDate'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

module.exports = { createApplication, updateApplication, listQuery };
