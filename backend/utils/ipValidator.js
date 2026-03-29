/**
 * IP Validation and Network Utilities
 * Handles IP range checking and IP extraction
 */

/**
 * Convert IP string to number for range comparison
 * @param {string} ip - IP address (e.g., "192.168.1.1")
 * @returns {number} IP as 32-bit integer
 */
function ipToNumber(ip) {
  const parts = ip.split('.');
  return (
    parseInt(parts[0]) * 256 ** 3 +
    parseInt(parts[1]) * 256 ** 2 +
    parseInt(parts[2]) * 256 +
    parseInt(parts[3])
  );
}

/**
 * Check if IP is within a range
 * @param {string} ip - IP to check
 * @param {string} rangeStart - Range start IP
 * @param {string} rangeEnd - Range end IP
 * @returns {boolean} True if IP is in range
 */
function isIPInRange(ip, rangeStart, rangeEnd) {
  const ipNum = ipToNumber(ip);
  const startNum = ipToNumber(rangeStart);
  const endNum = ipToNumber(rangeEnd);

  return ipNum >= startNum && ipNum <= endNum;
}

/**
 * Check if IP is a private network IP (RFC 1918)
 * @param {string} ip - IP address to check
 * @returns {boolean} True if private IP
 */
function isPrivateIP(ip) {
  const parts = ip.split('.');
  const first = parseInt(parts[0]);
  const second = parseInt(parts[1]);

  // 10.0.0.0 - 10.255.255.255
  if (first === 10) return true;

  // 172.16.0.0 - 172.31.255.255
  if (first === 172 && second >= 16 && second <= 31) return true;

  // 192.168.0.0 - 192.168.255.255
  if (first === 192 && second === 168) return true;

  // 127.0.0.0 - 127.255.255.255 (localhost)
  if (first === 127) return true;

  return false;
}

/**
 * Extract client IP from request
 * Handles proxy headers (X-Forwarded-For, etc.)
 * @param {Object} req - Express request object
 * @returns {string} Client IP address
 */
function getClientIP(req) {
  let ip =
    req.headers['x-forwarded-for'] ||
    req.headers['x-real-ip'] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    '0.0.0.0';

  // If x-forwarded-for contains multiple IPs, get the first one
  if (ip.includes(',')) {
    ip = ip.split(',')[0].trim();
  }

  // Remove IPv6 prefix if present
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }

  return ip;
}

/**
 * Check if IP is onsite (within office network range)
 * @param {string} ip - Client IP
 * @param {string} rangeStart - Office network start
 * @param {string} rangeEnd - Office network end
 * @returns {boolean} True if onsite
 */
function isOnsite(ip, rangeStart, rangeEnd) {
  return isIPInRange(ip, rangeStart, rangeEnd);
}

module.exports = {
  ipToNumber,
  isIPInRange,
  isPrivateIP,
  getClientIP,
  isOnsite,
};
