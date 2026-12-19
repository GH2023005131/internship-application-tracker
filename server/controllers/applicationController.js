const Application = require('../models/Application');

// Helper — throw 403 if application doesn't belong to req.user
const assertOwner = (application, userId) => {
  if (application.user.toString() !== userId.toString()) {
    const err = new Error('Not authorised to access this application');
    err.statusCode = 403;
    throw err;
  }
};

const validateApplicationDates = (body) => {
  ['appliedDate', 'deadline'].forEach((field) => {
    const value = body[field];
    if (value == null || value === '') return;

    const date = new Date(value);
    const datePrefix = typeof value === 'string'
      ? /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value)
      : null;
    const isImpossibleDate = datePrefix && (() => {
      const year = Number(datePrefix[1]);
      const month = Number(datePrefix[2]);
      const day = Number(datePrefix[3]);
      const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
      const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      return month < 1 || month > 12 || day < 1 || day > (daysInMonth[month - 1] || 0);
    })();

    if (Number.isNaN(date.getTime()) || isImpossibleDate) {
      const err = new Error(`${field} must be a valid date`);
      err.statusCode = 400;
      throw err;
    }
  });
};

// POST /api/applications
const createApplication = async (req, res) => {
  const { company, role, jobLink, location, appliedDate, deadline, status, notes } = req.body;

  validateApplicationDates(req.body);

  const application = await Application.create({
    user: req.user._id,
    company,
    role,
    jobLink,
    location,
    appliedDate: appliedDate || null,
    deadline: deadline || null,
    status: status || 'Saved',
    notes,
  });

  res.status(201).json({
    success: true,
    message: 'Application created',
    data: application,
  });
};

// GET /api/applications
const getApplications = async (req, res) => {
  const { search, status, sortBy } = req.query;

  const filter = { user: req.user._id };

  // Search: escape user input before building regex to prevent ReDoS /
  // invalid-regexp errors from characters like ( ) + * ? . \ ^ $ [ ] { } |
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ company: regex }, { role: regex }];
  }

  // Filter by status (comma-separated values)
  if (status) {
    const statuses = status.split(',').map((s) => s.trim());
    filter.status = { $in: statuses };
  }

  // Sort
  let sort = { createdAt: -1 }; // default: newest first
  if (sortBy === 'deadline_asc') sort = { deadline: 1 };
  if (sortBy === 'deadline_desc') sort = { deadline: -1 };

  const applications = await Application.find(filter).sort(sort);

  res.json({
    success: true,
    message: 'Applications retrieved',
    data: applications,
  });
};

// GET /api/applications/dashboard  — must be registered BEFORE /:id
const getDashboardStats = async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  // Count per status
  const statusCounts = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = {
    Saved: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };
  statusCounts.forEach(({ _id, count }) => {
    counts[_id] = count;
  });

  // Deadlines in the next 7 days (exclude Rejected and Offer)
  const upcoming = await Application.find({
    user: userId,
    deadline: { $gte: now, $lte: in7Days },
    status: { $nin: ['Rejected', 'Offer'] },
  }).sort({ deadline: 1 });

  // Overdue: status Saved only (spec FR-5.3) with a deadline that has passed
  const overdue = await Application.find({
    user: userId,
    deadline: { $lt: now },
    status: 'Saved',
  }).sort({ deadline: 1 });

  res.json({
    success: true,
    message: 'Dashboard stats retrieved',
    data: { counts, upcoming, overdue },
  });
};

// GET /api/applications/:id
const getApplication = async (req, res) => {
  const application = await Application.findById(req.params.id);

  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }

  assertOwner(application, req.user._id);

  res.json({
    success: true,
    message: 'Application retrieved',
    data: application,
  });
};

// PUT /api/applications/:id
const updateApplication = async (req, res) => {
  let application = await Application.findById(req.params.id);

  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }

  assertOwner(application, req.user._id);
  validateApplicationDates(req.body);

  const fields = ['company', 'role', 'jobLink', 'location', 'appliedDate', 'deadline', 'status', 'notes'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) application[f] = req.body[f];
  });

  await application.save(); // triggers pre('save') for status history

  res.json({
    success: true,
    message: 'Application updated',
    data: application,
  });
};

// DELETE /api/applications/:id
const deleteApplication = async (req, res) => {
  const application = await Application.findById(req.params.id);

  if (!application) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }

  assertOwner(application, req.user._id);

  await application.deleteOne();

  res.json({
    success: true,
    message: 'Application deleted',
    data: null,
  });
};

module.exports = {
  createApplication,
  getApplications,
  getDashboardStats,
  getApplication,
  updateApplication,
  deleteApplication,
};
