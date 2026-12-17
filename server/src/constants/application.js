const STATUSES = ['applied', 'oa', 'interview', 'offer', 'rejected', 'withdrawn'];
const CLOSED_STATUSES = ['offer', 'rejected', 'withdrawn'];
const JOB_TYPES = ['internship', 'full-time', 'part-time', 'contract'];
const SORT_OPTIONS = [
  'appliedDate', '-appliedDate',
  'company', '-company',
  'createdAt', '-createdAt',
  'followUpDate', '-followUpDate',
];
const FOLLOW_UP_WINDOW_DAYS = 7;

module.exports = { STATUSES, CLOSED_STATUSES, JOB_TYPES, SORT_OPTIONS, FOLLOW_UP_WINDOW_DAYS };
