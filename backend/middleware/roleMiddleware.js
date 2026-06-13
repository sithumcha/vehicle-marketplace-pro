/**
 * Express middleware to restrict route access based on user role.
 * 
 * @param {...string} roles - Permitted roles (e.g., 'Dealer', 'Admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Forbidden: Access denied for role '${req.user.role}'. Requires one of: [${roles.join(', ')}]` 
      });
    }
    
    next();
  };
};

module.exports = { authorize };
