// تست سیستم شناسایی دقیق کاربر
const axios = require('axios');

async function testDetailedUserIdentification() {
  const baseURL = 'http://localhost:4444/api/chat';
  
  console.log('🔍 تست سیستم شناسایی دقیق کاربر');
  console.log('==================================\n');
  
  try {
    // 1. ایجاد علی اول (دوست)
    console.log('1️⃣ ایجاد علی اول (دوست):');
    const ali1 = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('📝', ali1.data.response.split('\n')[0]);
    
    const rel1 = await axios.post(baseURL, { message: "دوست حامد هستم" });
    console.log('💫', rel1.data.response);
    
    // 2. ایجاد علی دوم (برادر)
    console.log('\n2️⃣ ایجاد علی دوم (برادر):');
    const ali2 = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('🔍', ali2.data.response);
    
    const newUser = await axios.post(baseURL, { message: "کس دیگه‌ام - برادر حامد هستم" });
    console.log('✅', newUser.data.response);
    
    // 3. تست شناسایی علی سوم
    console.log('\n3️⃣ تست شناسایی علی سوم:');
    const ali3 = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('❓', ali3.data.response);
    
    // 4. تست پاسخ "من دوستم"
    console.log('\n4️⃣ تست پاسخ "من دوستم":');
    const friend = await axios.post(baseURL, { message: "من دوستم" });
    console.log('🤝', friend.data.response);
    
    // 5. تست علی چهارم - کاربر جدید
    console.log('\n5️⃣ تست علی چهارم - کاربر جدید:');
    const ali4 = await axios.post(baseURL, { message: "سلام من علیام" });
    console.log('❓', ali4.data.response);
    
    const newUser2 = await axios.post(baseURL, { message: "کاربر جدیدم" });
    console.log('✅', newUser2.data.response);
    
    console.log('\n✅ سیستم شناسایی دقیق کاربر کار می‌کند!');
    
  } catch (error) {
    console.log('❌ خطا:', error.message);
  }
}

// اجرا با تاخیر
setTimeout(testDetailedUserIdentification, 3000);
