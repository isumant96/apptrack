const mongoose = require('mongoose');
const { STATUSES, JOB_TYPES } = require('../constants/application');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 100 },
    role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'applied' },
    location: { type: String, trim: true, maxlength: 100 },
    jobType: { type: String, enum: JOB_TYPES, default: 'internship' },
    jobUrl: { type: String, trim: true },
    salary: { type: String, trim: true, maxlength: 50 },
    appliedDate: { type: Date, default: Date.now },
    followUpDate: { type: Date, default: null },
    notes: { type: String, maxlength: 2000 },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, followUpDate: 1 });

// Record the initial status so the history always starts at creation.
applicationSchema.pre('save', function seedHistory() {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: this.status });
  }
});

applicationSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Application', applicationSchema);
