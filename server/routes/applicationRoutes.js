const express = require('express');
const protect = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const {
  createApplication,
  getApplications,
  getDashboardStats,
  getApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');

const router = express.Router();

// All routes require authentication
router.use(asyncHandler(protect));

// Dashboard must come before /:id
router.get('/dashboard', asyncHandler(getDashboardStats));

router.route('/')
  .get(asyncHandler(getApplications))
  .post(asyncHandler(createApplication));

router.route('/:id')
  .get(asyncHandler(getApplication))
  .put(asyncHandler(updateApplication))
  .delete(asyncHandler(deleteApplication));

module.exports = router;
