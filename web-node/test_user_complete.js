// تست کامل شناسایی کاربر
const axios = require('axios');

async function testUserIdentification() {
  const baseURL = 'http://localhost:4444/api/chat';
  
  console.log('🧪 تست شناسایی کاربر Fox AI');
  console.log('================================\n');
  
  // تست 1: رادین
  console.log('1️⃣ تست رادین:');
  try {
    const response1 = await axios.post(baseURL, {
      message: "سلام من رادینم"
    });
    console.log('✅ پاسخ:', response1.data.response);
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // تست 2: حامد
  console.log('2️⃣ تست حامد:');
  try {
    const response2 = await axios.post(baseURL, {
      message: "سلام من حامدم"
    });
    console.log('✅ پاسخ:', response2.data.response);
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // تست 3: علی (با ام جدا)
  console.log('3️⃣ تست علی:');
  try {
    const response3 = await axios.post(baseURL, {
      message: "سلام من علی ام"
    });
    console.log('✅ پاسخ:', response3.data.response);
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
  
  console.log('\n✅ تست کامل شد!');
}

testUserIdentification();
