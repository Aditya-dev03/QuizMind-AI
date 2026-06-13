const bcrypt = require('bcryptjs');
const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const getDashboardMetrics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch user basic data
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get all attempts for this user
    const attempts = await QuizAttempt.find({ userId })
      .sort({ createdAt: -1 })
      .populate({
        path: 'quizId',
        select: 'subject topics difficulty timer',
      });

    // Recalculate stats if needed, or pull from user model
    const totalAttempted = attempts.length;
    const averageAccuracy = user.averageScore;
    const currentStreak = user.streak;

    // Calculate strong and weak subjects/topics
    // We can compile topic performances from all attempts
    const topicPerformanceMap = {};
    let totalTimeSpent = 0;

    attempts.forEach(attempt => {
      totalTimeSpent += attempt.timeSpentSeconds;
      if (attempt.topicPerformance) {
        attempt.topicPerformance.forEach(tp => {
          if (!topicPerformanceMap[tp.topic]) {
            topicPerformanceMap[tp.topic] = { correct: 0, total: 0 };
          }
          topicPerformanceMap[tp.topic].correct += tp.correct;
          topicPerformanceMap[tp.topic].total += tp.total;
        });
      }
    });

    const strongTopics = [];
    const weakTopics = [];
    const topicsSummary = [];

    for (const [topic, stats] of Object.entries(topicPerformanceMap)) {
      const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
      topicsSummary.push({ topic, accuracy, ...stats });
      if (accuracy >= 70) {
        strongTopics.push(topic);
      } else {
        weakTopics.push(topic);
      }
    }

    // Sort topics by accuracy
    topicsSummary.sort((a, b) => b.accuracy - a.accuracy);
    const strongestSubject = topicsSummary.length > 0 ? topicsSummary[0].topic : 'N/A';
    const weakestSubject = topicsSummary.length > 1 ? topicsSummary[topicsSummary.length - 1].topic : (topicsSummary.length === 1 ? 'None' : 'N/A');

    // Recent attempts (up to 5)
    const recentQuizzes = attempts.slice(0, 5).map(att => ({
      attemptId: att._id,
      quizId: att.quizId?._id,
      subject: att.quizId?.subject || 'Custom Topic',
      topics: att.quizId?.topics || '',
      score: att.score,
      totalQuestions: att.totalQuestions,
      accuracy: att.accuracy,
      timeSpentSeconds: att.timeSpentSeconds,
      createdAt: att.createdAt,
    }));

    // Performance Trend (recharts line-graph format) over the last 10 attempts
    const performanceTrend = attempts.slice(0, 10).reverse().map((att, idx) => ({
      attemptNum: idx + 1,
      accuracy: att.accuracy,
      date: new Date(att.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      subject: att.quizId?.subject || 'Quiz',
    }));

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalAttempted,
          averageAccuracy,
          currentStreak,
          totalTimeSpent,
          strongestSubject,
          weakestSubject,
        },
        recentQuizzes,
        strongTopics: strongTopics.slice(0, 5),
        weakTopics: weakTopics.slice(0, 5),
        performanceTrend,
        topicsSummary,
      },
    });
  } catch (error) {
    console.error('Get Dashboard Metrics Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getQuizHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const attempts = await QuizAttempt.find({ userId })
      .sort({ createdAt: -1 })
      .populate({
        path: 'quizId',
        select: 'subject topics difficulty questions',
      });

    const data = attempts.map(att => ({
      attemptId: att._id,
      quizId: att.quizId?._id,
      subject: att.quizId?.subject || 'Quiz',
      topics: att.quizId?.topics || '',
      score: att.score,
      totalQuestions: att.totalQuestions,
      accuracy: att.accuracy,
      timeSpentSeconds: att.timeSpentSeconds,
      createdAt: att.createdAt,
      strongTopics: att.strongTopics,
      weakTopics: att.weakTopics,
      aiFeedback: att.aiFeedback,
      // Pass questions if UI wants to display detailed review
      questions: att.quizId?.questions || [],
      answers: att.answers,
    }));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Get Quiz History Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    // 1. Validate inputs are present
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new password are required.' });
    }

    // 2. Minimum length check
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
    }

    // 3. Fetch user including hashed password
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // 4. Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    // 5. Prevent reuse of same password
    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame) {
      return res.status(400).json({ success: false, message: 'New password cannot be the same as your current password.' });
    }

    // 6. Hash and save the new password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Change Password Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardMetrics,
  getQuizHistory,
  getProfile,
  changePassword,
};
