const Message = require('../models/Message');
const User = require('../models/User');

// Get all active conversations for the logged in user
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Aggregate to get the latest message per conversation
    const conversations = await Message.aggregate([
      { 
        $match: { 
          $or: [{ sender: userId }, { receiver: userId }] 
        } 
      },
      { 
        $sort: { createdAt: -1 } 
      },
      { 
        $group: {
          _id: '$conversationId',
          lastMessage: { $first: '$$ROOT' }
        }
      }
    ]);

    // Populate the 'other user' details for each conversation
    const populatedConversations = await Promise.all(
      conversations.map(async (conv) => {
        const msg = conv.lastMessage;
        const otherUserId = msg.sender.toString() === userId.toString() ? msg.receiver : msg.sender;
        const otherUser = await User.findById(otherUserId).select('name email role storefrontConfig.dealershipName storefrontConfig.logoUrl');
        
        // Count unread messages from the other user
        const unreadCount = await Message.countDocuments({
          conversationId: conv._id,
          sender: otherUserId,
          receiver: userId,
          read: false
        });

        return {
          conversationId: conv._id,
          otherUser,
          lastMessage: msg,
          unreadCount
        };
      })
    );

    // Sort by most recent message
    populatedConversations.sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));

    res.status(200).json({ success: true, conversations: populatedConversations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get entire thread between logged in user and another user
const getThread = async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user._id;
    
    const conversationId = Message.generateConversationId(userId, otherUserId);

    const messages = await Message.find({ conversationId })
      .populate('sender', 'name')
      .populate('receiver', 'name')
      .populate('vehicleId', 'title price images')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { conversationId, sender: otherUserId, receiver: userId, read: false },
      { $set: { read: true } }
    );

    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getConversations,
  getThread
};
