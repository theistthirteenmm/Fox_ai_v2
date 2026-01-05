// تست کامل سیستم روابط جدید
const axios = require('axios');

async function testRelationshipSystem() {
  const baseURL = 'http://localhost:4444/api/chat';
  
  console.log('🧪 تست سیستم روابط پیشرفته Fox AI');
  console.log('=====================================\n');
  
  const tests = [
    // خانواده نزدیک
    { name: 'سارا', intro: 'سلام من سارام', relation: 'همسر حامد هستم', expected: 'همسر' },
    { name: 'علی', intro: 'سلام من علیام', relation: 'پسر حامد هستم', expected: 'پسر' },
    { name: 'فاطمه', intro: 'سلام من فاطمه‌ام', relation: 'مادر حامد هستم', expected: 'مادر' },
    
    // دوستان
    { name: 'احمد', intro: 'سلام من احمدم', relation: 'بهترین دوست حامد هستم', expected: 'دوست صمیمی' },
    { name: 'مریم', intro: 'سلام من مریمم', relation: 'دوست حامد هستم', expected: 'دوست' },
    
    // همکاران
    { name: 'حسن', intro: 'سلام من حسنم', relation: 'همکار حامد هستم', expected: 'همکار' }
  ];
  
  for (let i = 0; i < tests.length; i++) {
    const test = tests[i];
    console.log(`${i + 1}️⃣ تست ${test.name} (${test.expected}):`);
    
    try {
      // معرفی
      const intro = await axios.post(baseURL, { message: test.intro });
      console.log('📝 معرفی:', intro.data.response.split('\n')[0]);
      
      // تعریف رابطه
      const relation = await axios.post(baseURL, { message: test.relation });
      console.log('💫 رابطه:', relation.data.response);
      
      // تست پیام عادی
      const normal = await axios.post(baseURL, { message: 'سلام چطوری؟' });
      console.log('💬 پیام عادی:', normal.data.response.split('\n')[0]);
      
    } catch (error) {
      console.log('❌ خطا:', error.message);
    }
    
    console.log('\n' + '='.repeat(60) + '\n');
  }
  
  console.log('✅ تست کامل شد!');
}

// اجرا با تاخیر برای اطمینان از راه‌اندازی سرور
setTimeout(testRelationshipSystem, 5000);
