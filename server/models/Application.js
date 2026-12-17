const mongoose = require('mongoose');

const STATUS_VALUES = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: STATUS_VALUES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
    },
    jobLink: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    appliedDate: {
      type: Date,
      default: null,
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: '{VALUE} is not a valid status',
      },
      default: 'Saved',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

// Record initial status on first save; record changes on updates
applicationSchema.pre('save', function () {
  if (this.isNew) {
    this.statusHistory = [{ status: this.status, changedAt: new Date() }];
  } else if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
});

module.exports = mongoose.model('Application', applicationSchema);
