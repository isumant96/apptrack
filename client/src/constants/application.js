// Keep in sync with server/src/constants/application.js
export const STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied' },
  { value: 'oa', label: 'Online assessment' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

export const JOB_TYPE_OPTIONS = [
  { value: 'internship', label: 'Internship' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
];

export const SORT_OPTIONS = [
  { value: '-appliedDate', label: 'Newest applied' },
  { value: 'appliedDate', label: 'Oldest applied' },
  { value: '-createdAt', label: 'Recently added' },
  { value: 'company', label: 'Company A–Z' },
  { value: '-company', label: 'Company Z–A' },
];

export const DEFAULT_SORT = '-appliedDate';
export const PAGE_SIZE = 10;

const toLabels = (options) => Object.fromEntries(options.map((o) => [o.value, o.label]));
export const STATUS_LABELS = toLabels(STATUS_OPTIONS);
export const JOB_TYPE_LABELS = toLabels(JOB_TYPE_OPTIONS);
