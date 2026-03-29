/**
 * User Routes
 * User profile, IP management, and device management
 */

const express = require('express');
const {
  getProfile,
  addAllowedIP,
  removeAllowedIP,
  getAllowedIPs,
  enableOnsiteOnlyAccess,
  disableOnsiteOnlyAccess,
  getDevices,
  getCurrentIP,
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { validateAddIP, validateRemoveIP } = require('../middlewares/validationMiddleware');

const router = express.Router();

// All routes are protected
router.use(protect);

/**
 * Profile Routes
 */
router.get('/profile', getProfile);
router.get('/current-ip', getCurrentIP);

/**
 * IP Whitelist Routes
 */
router.get('/allowed-ips', getAllowedIPs);
router.post('/add-ip', validateAddIP, addAllowedIP);
router.delete('/remove-ip', validateRemoveIP, removeAllowedIP);

/**
 * Access Control Routes
 */
router.post('/enable-onsite-access', enableOnsiteOnlyAccess);
router.post('/disable-onsite-access', disableOnsiteOnlyAccess);

/**
 * Device Management Routes
 */
router.get('/devices', getDevices);

module.exports = router;
