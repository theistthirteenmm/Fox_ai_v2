// تست سیستم فیدبک
const FeedbackSystem = require('./FeedbackSystem');
const AdvancedLearning = require('./AdvancedLearning');

const advancedLearning = new AdvancedLearning();
const feedbackSystem = new FeedbackSystem(advancedLearning);

// تست 1: ثبت پیام
console.log('1️⃣ ثبت پیام bot:');
feedbackSystem.recordBotMessage('test_user', 'سلام دوست عزیز! چطوری؟');

// تست 2: تشخیص فیدبک
console.log('\n2️⃣ تشخیص فیدبک:');
const feedback = feedbackSystem.detectFeedback('دیگه دوست عزیز نگو', 'test_user');
console.log('Feedback detected:', feedback);

// تست 3: پردازش فیدبک
if (feedback) {
  console.log('\n3️⃣ پردازش فیدبک:');
  const result = feedbackSystem.processFeedback(feedback, 'test_user');
  console.log('Result:', result);
}

// تست 4: آمار
console.log('\n4️⃣ آمار فیدبک:');
const stats = feedbackSystem.getCorrectionStats();
console.log('Stats:', stats);
