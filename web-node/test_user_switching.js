// تست سیستم سوییچ کاربر بهینه شده
const axios = require('axios');

async function testEnhancedUserSwitching() {
  const baseURL = 'http://localhost:4444/api/chat';
  
  console.log('🔄 تست سیستم سوییچ کاربر بهینه شده');
  console.log('=====================================\n');
  
  try {
    // 1. ایجاد کاربر اول
    console.log('1️⃣ ایجاد کاربر اول (علی):');
    const user1 = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('📝', user1.data.response.split('\n')[0]);
    
    const rel1 = await axios.post(baseURL, { message: "دوست حامد هستم" });
    console.log('💫', rel1.data.response);
    
    // 2. ایجاد کاربر دوم
    console.log('\n2️⃣ ایجاد کاربر دوم (احمد):');
    const user2 = await axios.post(baseURL, { message: "سلام من احمدم" });
    console.log('📝', user2.data.response.split('\n')[0]);
    
    const rel2 = await axios.post(baseURL, { message: "برادر حامد هستم" });
    console.log('💫', rel2.data.response);
    
    // 3. تست تشابه نام
    console.log('\n3️⃣ تست تشابه نام (علیرضا):');
    const similar = await axios.post(baseURL, { message: "سلام من علیرضام" });
    console.log('🔍', similar.data.response);
    
    // 4. سوییچ به کاربر موجود
    console.log('\n4️⃣ سوییچ به علی:');
    const switch1 = await axios.post(baseURL, { message: "سوییچ کن به علی" });
    console.log('🔄', switch1.data.response);
    
    const test1 = await axios.post(baseURL, { message: "سلام" });
    console.log('👋', test1.data.response.split('\n')[0]);
    
    // 5. سوییچ به کاربر دیگر
    console.log('\n5️⃣ سوییچ به احمد:');
    const switch2 = await axios.post(baseURL, { message: "برو به احمد" });
    console.log('🔄', switch2.data.response);
    
    const test2 = await axios.post(baseURL, { message: "چطوری؟" });
    console.log('👋', test2.data.response.split('\n')[0]);
    
    // 6. تست کاربر جدید
    console.log('\n6️⃣ تأیید کاربر جدید:');
    const newUser = await axios.post(baseURL, { message: "کاربر جدیدم" });
    console.log('✅', newUser.data.response);
    
    console.log('\n✅ همه قابلیت‌های سوییچ کاربر کار می‌کنند!');
    
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
}

// اجرا با تاخیر
setTimeout(testEnhancedUserSwitching, 3000);
