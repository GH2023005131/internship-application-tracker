const mongoose = require('mongoose');

const STATUS_VALUES = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const isHttpUrl = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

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
      maxlength: [120, 'Company must be 120 characters or fewer'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [120, 'Role must be 120 characters or fewer'],
    },
    jobLink: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2048, 'Job link must be 2048 characters or fewer'],
      validate: {
        validator: isHttpUrl,
        message: 'Job link must be a valid HTTP or HTTPS URL',
      },
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location must be 120 characters or fewer'],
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
      maxlength: [5000, 'Notes must be 5000 characters or fewer'],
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
