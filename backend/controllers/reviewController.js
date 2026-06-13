const Review = require('../models/Review');
const User = require('../models/User');

const getAgentReviews = async (req, res) => {
  try {
    const { agentId } = req.params;
    
    // Validate agent exists
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'Agent') {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    const reviews = await Review.find({ targetAgent: agentId })
      .populate('author', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createReview = async (req, res) => {
  try {
    const { agentId } = req.params;
    const { rating, comment } = req.body;
    
    // Cannot review yourself
    if (agentId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot review yourself' });
    }

    // Validate agent exists
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'Agent') {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    // Check if review already exists
    const existing = await Review.findOne({ author: req.user._id, targetAgent: agentId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this dealership' });
    }

    // Create review
    const review = await Review.create({
      author: req.user._id,
      targetAgent: agentId,
      rating: Number(rating),
      comment
    });

    // Recalculate average rating
    const stats = await Review.aggregate([
      { $match: { targetAgent: agent._id } },
      { $group: { _id: '$targetAgent', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    if (stats.length > 0) {
      agent.storefrontConfig.averageRating = Math.round(stats[0].avgRating * 10) / 10;
      agent.storefrontConfig.totalReviews = stats[0].count;
      await agent.save();
    }

    // Populate author before returning
    await review.populate('author', 'name');

    res.status(201).json({ success: true, review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this dealership' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAgentReviews,
  createReview
};
