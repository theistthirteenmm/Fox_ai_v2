// تست نهایی سیستم شناسایی دقیق
const axios = require('axios');

async function testFinalIdentification() {
  const baseURL = 'http://localhost:4444/api/chat';
  
  console.log('🎯 تست نهایی سیستم شناسایی دقیق');
  console.log('=================================\n');
  
  try {
    // 1. علی اول - دوست
    console.log('1️⃣ علی اول (دوست):');
    let response = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('📝', response.data.response.split('\n')[0]);
    
    response = await axios.post(baseURL, { message: "دوست حامد هستم" });
    console.log('✅', response.data.response);
    
    // 2. علی دوم - تست تشخیص
    console.log('\n2️⃣ علی دوم - تست تشخیص:');
    response = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('❓', response.data.response);
    
    // 3. علی دوم - کاربر جدید (برادر)
    console.log('\n3️⃣ علی دوم - کاربر جدید (برادر):');
    response = await axios.post(baseURL, { message: "کس دیگه‌ام - برادر حامد هستم" });
    console.log('✅', response.data.response);
    
    // 4. علی سوم - تست چندتایی
    console.log('\n4️⃣ علی سوم - تست چندتایی:');
    response = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('❓', response.data.response);
    
    // 5. انتخاب علی دوست
    console.log('\n5️⃣ انتخاب علی دوست:');
    response = await axios.post(baseURL, { message: "من دوستم" });
    console.log('🤝', response.data.response);
    
    // 6. تست پیام عادی
    console.log('\n6️⃣ تست پیام عادی:');
    response = await axios.post(baseURL, { message: "چطوری؟" });
    console.log('💬', response.data.response.split('\n')[0]);
    
    console.log('\n✅ سیستم شناسایی دقیق کاربر کامل شد!');
    
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
}

setTimeout(testFinalIdentification, 3000);
