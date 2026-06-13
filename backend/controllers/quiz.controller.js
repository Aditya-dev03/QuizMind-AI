const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const User = require('../models/User');
const { generateQuizQuestions, generateFeedback } = require('../services/ai.service');

const generateQuiz = async (req, res) => {
  console.log("Generate quiz route hit")
  console.log(req.body)

  try {
    const { subject, topics, numberOfQuestions, difficulty, timer } = req.body;

    if (!subject || !topics || !numberOfQuestions || !difficulty) {
      console.warn("generateQuiz validation failed: Missing required fields");
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const count = parseInt(numberOfQuestions, 10);
    if (isNaN(count) || count < 1 || count > 50) {
      console.warn("generateQuiz validation failed: invalid questions count", count);
      return res.status(400).json({
        success: false,
        message: 'Number of questions must be between 1 and 50.'
      });
    }

    // Call AI Service
    console.log(`Calling generateQuizQuestions with subject: ${subject}, topics: ${topics}, count: ${count}, difficulty: ${difficulty}`);
    const questions = await generateQuizQuestions(subject, topics, count, difficulty);

    console.log(`Generated question count: ${questions.length}`);

    // Save to DB
    const newQuiz = new Quiz({
      subject,
      topics,
      difficulty,
      timer: timer || 0,
      questions,
      userId: req.user ? req.user.id : undefined
    });

    const savedQuiz = await newQuiz.save();
    console.log("Quiz saved successfully in DB. Quiz ID:", savedQuiz._id);

    res.status(201).json({
      success: true,
      data: savedQuiz
    });
  } catch (error) {
    console.error("Quiz Generation Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error"
    });
  }
};

const submitQuiz = async (req, res) => {
  console.log("=== BACKEND: submitQuiz controller hit ===");
  console.log("Request URL:", req.originalUrl);
  console.log("Request payload:", req.body);

  try {
    const { quizId, answers, timeSpentSeconds } = req.body;

    if (!quizId || !answers) {
      console.warn("submitQuiz validation failed: Missing required fields");
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    let correctCount = 0;
    const topicPerformanceMap = {}; // { topicName: { correct: 0, total: 0 } }

    // Analytics Calculation
    quiz.questions.forEach((q) => {
      const topic = q.topic || 'General';
      if (!topicPerformanceMap[topic]) {
        topicPerformanceMap[topic] = { correct: 0, total: 0 };
      }

      topicPerformanceMap[topic].total += 1;

      if (answers[q.id] === q.correctOptionId) {
        correctCount += 1;
        topicPerformanceMap[topic].correct += 1;
      }
    });

    const totalQuestions = quiz.questions.length;
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const score = correctCount; // Alternatively, apply custom score scaling

    // Identify weak and strong topics
    const strongTopics = [];
    const weakTopics = [];
    const topicPerformanceArr = [];

    for (const [topic, stats] of Object.entries(topicPerformanceMap)) {
      topicPerformanceArr.push({ topic, correct: stats.correct, total: stats.total });
      const topicAccuracy = stats.correct / stats.total;
      if (topicAccuracy >= 0.7) {
        strongTopics.push(topic);
      } else {
        weakTopics.push(topic);
      }
    }

    // Generate AI Feedback
    const aiFeedback = await generateFeedback(score, accuracy, strongTopics, weakTopics);

    // Save Attempt
    const attempt = new QuizAttempt({
      quizId,
      answers,
      score,
      totalQuestions,
      accuracy,
      timeSpentSeconds: timeSpentSeconds || 0,
      topicPerformance: topicPerformanceArr,
      strongTopics,
      weakTopics,
      aiFeedback,
      userId: req.user ? req.user.id : undefined
    });

    const savedAttempt = await attempt.save();

    // If logged in, update User progress metrics (streak, accuracy, quizzesCount)
    if (req.user) {
      const user = await User.findById(req.user.id);
      if (user) {
        // Recalculate averageScore (accuracy)
        const oldTotal = user.quizzesAttempted || 0;
        const newTotal = oldTotal + 1;
        const currentAvg = user.averageScore || 0;
        const newAvg = Math.round(((currentAvg * oldTotal) + accuracy) / newTotal);

        user.quizzesAttempted = newTotal;
        user.averageScore = newAvg;

        // Calculate streak
        const now = new Date();
        const lastAttemptDate = user.lastQuizAttemptAt;

        if (!lastAttemptDate) {
          // First quiz ever
          user.streak = 1;
        } else {
          // Calculate difference in days
          const diffTime = Math.abs(now - lastAttemptDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          // If completed on the next calendar day, increment streak.
          // If completed on the same day, preserve streak.
          // If > 1 day, reset streak to 1.
          const isSameDay = now.toDateString() === lastAttemptDate.toDateString();

          if (!isSameDay) {
            if (diffDays <= 1) {
              user.streak += 1;
            } else {
              user.streak = 1;
            }
          }
        }

        user.lastQuizAttemptAt = now;
        await user.save();
      }
    }

    res.status(201).json({
      success: true,
      data: savedAttempt
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  generateQuiz,
  submitQuiz
};
