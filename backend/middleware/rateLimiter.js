// Simple in-memory rate limiter to protect endpoints from scraping bots
const ipCache = new Map();

// Clean up expired IPs periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of ipCache.entries()) {
    if (now > data.resetTime) {
      ipCache.delete(ip);
    }
  }
}, 5 * 60 * 1000);

const rateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000; // 15 mins
  const max = options.max || 100; // limit each IP to 100 requests per windowMs
  
  return (req, res, next) => {
    // Get client IP address
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const now = Date.now();
    
    if (!ipCache.has(ip)) {
      ipCache.set(ip, {
        count: 1,
        resetTime: now + windowMs
      });
      return next();
    }
    
    const clientData = ipCache.get(ip);
    
    if (now > clientData.resetTime) {
      // Window expired, reset
      clientData.count = 1;
      clientData.resetTime = now + windowMs;
      return next();
    }
    
    clientData.count++;
    
    if (clientData.count > max) {
      return res.status(429).json({
        message: 'Too many search requests from this IP. Please try again after 15 minutes.'
      });
    }
    
    next();
  };
};

module.exports = rateLimiter;
