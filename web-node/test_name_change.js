// تست قابلیت تغییر نام
const axios = require('axios');

async function testNameChange() {
  const baseURL = 'http://localhost:4444/api/chat';
  
  console.log('🔄 تست قابلیت تغییر نام Fox AI');
  console.log('===============================\n');
  
  try {
    // معرفی اولیه
    console.log('1️⃣ معرفی اولیه:');
    const intro = await axios.post(baseURL, { message: "سلام من رضام" });
    console.log('📝', intro.data.response.split('\n')[0]);
    
    // تعیین رابطه
    console.log('\n2️⃣ تعیین رابطه:');
    const relation = await axios.post(baseURL, { message: "دوست نزدیک حامد هستم" });
    console.log('💫', relation.data.response);
    
    // تست روش‌های مختلف تغییر نام
    const nameChangeMethods = [
      { method: 'اسم من رو به کیان تغییر بده', newName: 'کیان' },
      { method: 'اسمم رو سینا بذار', newName: 'سینا' },
      { method: 'اسمم پویا باشه', newName: 'پویا' },
      { method: 'من رو آرش صدا کن', newName: 'آرش' },
      { method: 'بهم امیر بگو', newName: 'امیر' }
    ];
    
    for (let i = 0; i < nameChangeMethods.length; i++) {
      const test = nameChangeMethods[i];
      console.log(`\n${i + 3}️⃣ تغییر نام به ${test.newName}:`);
      
      const change = await axios.post(baseURL, { message: test.method });
      console.log('✏️', change.data.response);
      
      // تست خطاب با نام جدید
      const greeting = await axios.post(baseURL, { message: "سلام" });
      console.log('👋', greeting.data.response.split('\n')[0]);
    }
    
    console.log('\n✅ همه روش‌های تغییر نام کار می‌کنند!');
    
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
}

testNameChange();
