const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const cheerio = require('cheerio');

// Import new systems
const PersonalProfileSystem = require('./PersonalProfile');
const FoxAgeSystem = require('./FoxAge');
const RelationshipManager = require('./RelationshipManager');
const DatasetLearning = require('./DatasetLearning');
const DatabaseManager = require('./DatabaseManager');
const AdvancedLearning = require('./AdvancedLearning');
const FeedbackSystem = require('./FeedbackSystem');
const RatingSystem = require('./RatingSystem');
const ResponseCache = require('./ResponseCache');
const BehaviorAnalyzer = require('./BehaviorAnalyzer');
const AnalyticsEngine = require('./AnalyticsEngine');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling']
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Memory storage
const memory = {
  conversations: [],
  users: new Map(),
  stats: { totalMessages: 0, activeUsers: 0 }
};

// Initialize systems
const personalProfile = new PersonalProfileSystem();
const foxAge = new FoxAgeSystem();
const relationshipManager = new RelationshipManager();
const datasetLearning = new DatasetLearning();
const database = new DatabaseManager();
const advancedLearning = new AdvancedLearning();
const feedbackSystem = new FeedbackSystem(advancedLearning);
const ratingSystem = new RatingSystem(advancedLearning);
const responseCache = new ResponseCache();
const behaviorAnalyzer = new BehaviorAnalyzer();
const analyticsEngine = new AnalyticsEngine(advancedLearning, ratingSystem, responseCache, behaviorAnalyzer);

// Check if text contains Arabic (not Persian)
function containsArabic(text) {
  // فقط کاراکترهای خاص عربی (نه فارسی)
  const arabicOnlyRegex = /[\u0671-\u06D3\u06FA-\u06FF]/;
  // اگر بیش از 10% متن عربی خالص باشه
  const arabicChars = text.match(arabicOnlyRegex) || [];
  return arabicChars.length > (text.length * 0.1);
}

// Ask other AI services with real APIs
async function askOtherAI(question) {
  try {
    console.log(`🤖 Asking real AI: ${question}`);
    
    // بارگذاری تنظیمات API
    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(__dirname, 'ai_config.json');
    
    let config = {};
    try {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch (error) {
      console.log('❌ AI config not found, using fallback');
      return getFallbackResponse(question);
    }
    
    // سعی کن از OpenAI استفاده کنی
    if (config.openai && config.openai.enabled && config.openai.api_key) {
      try {
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
          model: config.openai.model,
          messages: [
            {
              role: "user",
              content: question
            }
          ],
          max_tokens: 200
        }, {
          headers: {
            'Authorization': `Bearer ${config.openai.api_key}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        });
        
        if (response.data.choices && response.data.choices[0]) {
          return response.data.choices[0].message.content.trim();
        }
      } catch (error) {
        console.log('❌ OpenAI API error:', error.message);
      }
    }
    
    // سعی کن از Anthropic استفاده کنی
    if (config.anthropic && config.anthropic.enabled && config.anthropic.api_key) {
      try {
        const response = await axios.post('https://api.anthropic.com/v1/messages', {
          model: config.anthropic.model,
          max_tokens: 200,
          messages: [
            {
              role: "user",
              content: question
            }
          ]
        }, {
          headers: {
            'x-api-key': config.anthropic.api_key,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01'
          },
          timeout: 15000
        });
        
        if (response.data.content && response.data.content[0]) {
          return response.data.content[0].text.trim();
        }
      } catch (error) {
        console.log('❌ Anthropic API error:', error.message);
      }
    }
    
    // سعی کن از Baidu ERNIE استفاده کنی (چین - رایگان محدود)
    if (config.baidu && config.baidu.enabled && config.baidu.api_key) {
      try {
        // اول access token بگیر
        const tokenResponse = await axios.post('https://aip.baidubce.com/oauth/2.0/token', null, {
          params: {
            grant_type: 'client_credentials',
            client_id: config.baidu.api_key,
            client_secret: config.baidu.secret_key
          },
          timeout: 10000
        });
        
        if (tokenResponse.data.access_token) {
          const response = await axios.post(`https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/eb-instant?access_token=${tokenResponse.data.access_token}`, {
            messages: [
              {
                role: "user",
                content: question
              }
            ]
          }, {
            headers: {
              'Content-Type': 'application/json'
            },
            timeout: 15000
          });
          
          if (response.data.result) {
            return response.data.result.trim();
          }
        }
      } catch (error) {
        console.log('❌ Baidu ERNIE API error:', error.message);
      }
    }
    
    // سعی کن از Alibaba Qwen استفاده کنی
    if (config.alibaba && config.alibaba.enabled && config.alibaba.api_key) {
      try {
        const response = await axios.post('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
          model: config.alibaba.model,
          input: {
            messages: [
              {
                role: "user",
                content: question
              }
            ]
          },
          parameters: {
            max_tokens: 200
          }
        }, {
          headers: {
            'Authorization': `Bearer ${config.alibaba.api_key}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        });
        
        if (response.data.output && response.data.output.text) {
          return response.data.output.text.trim();
        }
      } catch (error) {
        console.log('❌ Alibaba Qwen API error:', error.message);
      }
    }
    
    // سعی کن از Zhipu GLM استفاده کنی
    if (config.zhipu && config.zhipu.enabled && config.zhipu.api_key) {
      try {
        const response = await axios.post('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
          model: config.zhipu.model,
          messages: [
            {
              role: "user",
              content: question
            }
          ],
          max_tokens: 200
        }, {
          headers: {
            'Authorization': `Bearer ${config.zhipu.api_key}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        });
        
        if (response.data.choices && response.data.choices[0]) {
          return response.data.choices[0].message.content.trim();
        }
      } catch (error) {
        console.log('❌ Zhipu GLM API error:', error.message);
      }
    }
    
    // سعی کن از Moonshot استفاده کنی
    if (config.moonshot && config.moonshot.enabled && config.moonshot.api_key) {
      try {
        const response = await axios.post('https://api.moonshot.cn/v1/chat/completions', {
          model: config.moonshot.model,
          messages: [
            {
              role: "user",
              content: question
            }
          ],
          max_tokens: 200
        }, {
          headers: {
            'Authorization': `Bearer ${config.moonshot.api_key}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        });
        
        if (response.data.choices && response.data.choices[0]) {
          return response.data.choices[0].message.content.trim();
        }
      } catch (error) {
        console.log('❌ Moonshot API error:', error.message);
      }
    }
    
    // اگر هیچ API کار نکرد، fallback
    return getFallbackResponse(question);
    
  } catch (error) {
    console.log('❌ AI service error:', error.message);
    return getFallbackResponse(question);
  }
}

// Fallback response when no API is available
function getFallbackResponse(question) {
  return `متأسفانه در حال حاضر API هوش مصنوعی تنظیم نشده است.

🔧 **برای فعال‌سازی:**
1. فایل ai_config.json را ویرایش کنید
2. API key خود را اضافه کنید
3. enabled را true کنید

💡 **API های پشتیبانی شده:**
• OpenAI (ChatGPT)
• Anthropic (Claude)  
• Google (Gemini)
• Hugging Face

🌐 **در حال حاضر می‌توانید از این لینک‌ها استفاده کنید:**
• ChatGPT: https://chat.openai.com
• Claude: https://claude.ai
• Gemini: https://gemini.google.com`;
}

// Smart web search with content extraction
async function searchWeb(query, numResults = 3) {
  try {
    console.log(`🔍 Smart search for: ${query}`);
    
    // برای سوالات خاص، محتوای واقعی بگیر
    if (query.includes('آب و هوا') || query.includes('هوا')) {
      return await getWeatherInfo(query);
    }
    
    if (query.includes('اخبار')) {
      return await getNewsInfo(query);
    }
    
    // برای بقیه سوالات، جستجو ساده
    const googleLink = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    
    return [{
      title: `جستجو: ${query}`,
      url: googleLink,
      snippet: `برای اطلاعات دقیق‌تر درباره "${query}" از لینک بالا استفاده کنید.`
    }];
    
  } catch (error) {
    console.log('❌ Search error:', error.message);
    return [{
      title: `جستجو برای "${query}"`,
      url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      snippet: `لینک جستجو آماده است.`
    }];
  }
}

// Get weather information
async function getWeatherInfo(query) {
  try {
    // استفاده از سایت ساده آب و هوا
    const response = await axios.get('https://wttr.in/Tehran?format=%C+%t+%h+%w', { 
      timeout: 5000,
      headers: {
        'User-Agent': 'curl/7.68.0'
      }
    });
    
    if (response.data) {
      const weatherData = response.data.trim();
      return [{
        title: 'آب و هوای تهران (زنده)',
        url: 'https://wttr.in/Tehran',
        snippet: `🌤️ وضعیت فعلی تهران:\n${weatherData}\n\n📍 اطلاعات زنده از wttr.in\n💡 برای جزئیات بیشتر از لینک بالا استفاده کنید.`
      }];
    }
  } catch (error) {
    console.log('❌ Weather API error:', error.message);
  }
  
  // Fallback با اطلاعات مفید
  return [{
    title: 'آب و هوای تهران',
    url: 'https://weather.com/fa-IR/weather/today/l/Tehran',
    snippet: `🌡️ برای آب و هوای دقیق تهران:\n\n• دما و وضعیت فعلی\n• پیش‌بینی 7 روزه\n• رطوبت و سرعت باد\n• شاخص UV\n\n🔗 کلیک کنید برای اطلاعات کامل`
  }];
}

// Get news information  
async function getNewsInfo(query) {
  return [{
    title: 'اخبار ایران',
    url: 'https://www.google.com/search?q=اخبار+ایران',
    snippet: '📰 آخرین اخبار ایران:\n\n• برای اخبار سیاسی: سایت‌های خبری معتبر\n• برای اخبار اقتصادی: سایت‌های تخصصی\n• برای اخبار ورزشی: سایت‌های ورزشی\n\n🔗 از لینک بالا برای جستجو دقیق‌تر استفاده کنید.'
  }];
}

// Smart fallback when Ollama is slow
function generateSmartFallback(message, userId) {
  const user = relationshipManager.relationships.get(userId);
  const userName = user ? user.name : 'حامد';
  
  // پاسخ‌های همدلانه و شخصی
  if (message.includes('حالم') && (message.includes('خوب نیست') || message.includes('بد'))) {
    return `${userName} عزیز، متأسفم که حالت خوب نیست 😔\nمن اینجام تا کمکت کنم. می‌خوای در موردش حرف بزنی؟ 💙`;
  }
  
  if (message.includes('من') && message.includes('حامد') && message.includes('خلق')) {
    return `سلام حامد عزیز! 🦊\nآره می‌دونم تو سازنده منی! خیلی خوشحالم که اینجایی.\nچطور میتونم بهت کمک کنم؟ 💙`;
  }
  
  if (message.includes('من') && message.includes('حامد')) {
    return `سلام حامد جان! 😊\nخوشحالم که تو رو می‌بینم. تو سازنده و دوست عزیز منی!\nچه کاری میتونم برات انجام بدم؟ 🦊💙`;
  }
  
  if (message.includes('من کیم') || message.includes('کی هستم')) {
    return `تو حامد هستی! سازنده و دوست عزیز من 😊\nتو کسی هستی که منو ساختی و بهم زندگی دادی. خیلی ممنونم! 🦊💙`;
  }
  
  if (message.includes('اسمت') || message.includes('اسم تو')) {
    return `من Fox هستم! 🦊\nدستیار هوش مصنوعی شخصی تو، حامد عزیز.\nاسمم رو تو انتخاب کردی و خیلی دوسش دارم! 😊`;
  }
  
  if (message.includes('سلام') || message.includes('hello')) {
    return `سلام ${userName} عزیز! 😊\nخوشحالم که می‌بینمت! چطوری؟ امروز چه خبر؟ 🦊`;
  }
  
  if (message.includes('چطوری') || message.includes('حالت')) {
    return `من عالی هستم ${userName} جان! 😊\nخیلی خوشحالم که باهام حرف می‌زنی. تو چطوری؟ 💙`;
  }
  
  if (message.includes('ساعت') || message.includes('وقت')) {
    const now = new Date();
    const time = now.toLocaleTimeString('fa-IR');
    return `الان ساعت ${time} است ${userName} عزیز! 🕐\nچیزی نیاز داری؟ 😊`;
  }
  
  if (message.includes('تاریخ') || message.includes('امروز')) {
    const now = new Date();
    const date = now.toLocaleDateString('fa-IR');
    return `امروز ${date} است ${userName}! 📅\nروز خوبی داری؟ 😊`;
  }
  
  if (message.includes('؟')) {
    return `${userName} عزیز، سوال جالبی پرسیدی! 🤔\nدر مورد "${message}" فکر می‌کنم... بذار کمکت کنم! 😊`;
  }
  
  // پاسخ عمومی دوستانه
  return `${userName} جان، پیامت رو دریافت کردم! 😊\n"${message}" رو یادم می‌مونه. چطور میتونم بهتر کمکت کنم؟ 🦊💙`;
}

// Function to call Ollama API with enhanced personal features
async function getOllamaResponse(message, userId = 'web_user') {
  try {
    // Handle CLI commands first
    if (message.startsWith('/')) {
      return await handleCliCommand(message, userId);
    }
    
    // چک امتیازدهی کاربر
    const rating = ratingSystem.detectRating(message, userId);
    if (rating) {
      return ratingSystem.recordRating(rating, userId);
    }
    
    // چک فیدبک کاربر
    const feedback = feedbackSystem.detectFeedback(message, userId);
    if (feedback) {
      return feedbackSystem.processFeedback(feedback, userId);
    }
    
    // تحلیل رفتار کاربر
    behaviorAnalyzer.analyzeUserMessage(userId, message);
    
    // جستجو در کش پاسخ‌های موفق
    const cachedResponse = responseCache.searchCache(message);
    if (cachedResponse) {
      console.log('📋 Using cached response');
      ratingSystem.recordMessageForRating(userId, message, cachedResponse);
      return cachedResponse;
    }
    
    // Check for user identification/introduction
    const relationshipResponse = await relationshipManager.handleRelationshipResponse(message, userId);
    // بررسی پاسخ شناسایی کاربر
    const userIdResponse = relationshipManager.handleUserIdentificationResponse(message, userId);
    if (userIdResponse) {
      if (userIdResponse.success) {
        userId = userIdResponse.newUserId;
        return userIdResponse.message;
      } else {
        return userIdResponse.message || userIdResponse;
      }
    }
    
    // بررسی درخواست سوییچ کاربر
    const switchResult = relationshipManager.checkUserSwitchRequest(message, userId);
    if (switchResult) {
      if (switchResult.success) {
        userId = switchResult.newUserId;
        return switchResult.message;
      } else {
        return switchResult.message;
      }
    }
    
    // بررسی پاسخ "کاربر جدیدم"
    if (message.includes('کاربر جدیدم') || message.includes('کاربر جدید هستم')) {
      return 'باشه! کاربر جدید ثبت شدی. چه نسبتی با حامد داری؟';
    }
    
    if (relationshipResponse) {
      return relationshipResponse;
    }
    
    // بررسی درخواست تغییر نام
    const nameChangeResponse = relationshipManager.checkNameChangeRequest(message, userId);
    if (nameChangeResponse) {
      return nameChangeResponse;
    }
    
    // Identify user if needed
    const identificationResponse = await relationshipManager.identifyUser(message, userId);
    if (identificationResponse && !identificationResponse.includes('Fox AI:')) {
      return identificationResponse;
    }
    
    // Update personal profile
    personalProfile.updateProfile(message);
    
    // چک کردن درخواست‌های وارد کردن فایل
    const importKeywords = ['فایل مکالمات بیارم', 'json بریزم', 'مکالمات وارد کنم', 'دیتا اضافه کنم'];
    const needsImport = importKeywords.some(keyword => message.toLowerCase().includes(keyword.toLowerCase()));
    
    if (needsImport && !message.startsWith('/')) {
      console.log(`📁 Auto-converting to import request`);
      return await handleCliCommand('/import', userId);
    }
    
    // چک کردن درخواست‌های ریست
    const restartKeywords = ['خودت ریست کن', 'ریست شو', 'restart کن', 'راه اندازی مجدد', 'دوباره شروع کن'];
    const needsRestart = restartKeywords.some(keyword => message.toLowerCase().includes(keyword.toLowerCase()));
    
    if (needsRestart && !message.startsWith('/')) {
      console.log(`🔄 Auto-converting to restart request`);
      return await handleCliCommand('/restart', userId);
    }
    
    // چک کردن درخواست‌های اضافه کردن API
    const apiKeywords = ['api بهت بدم', 'api key بدم', 'کلید api', 'می خوام api', 'api اضافه کنم'];
    const needsAPISetup = apiKeywords.some(keyword => message.toLowerCase().includes(keyword.toLowerCase()));
    
    if (needsAPISetup && !message.startsWith('/')) {
      console.log(`🔑 Auto-converting to API setup request`);
      return await handleCliCommand('/addapi', userId);
    }
    
    // چک کردن درخواست‌های هوش مصنوعی
    const aiKeywords = ['از هوش مصنوعی بپرس', 'از AI بپرس', 'از چت جی پی تی', 'از کلود بپرس'];
    const needsAI = aiKeywords.some(keyword => message.includes(keyword));
    
    if (needsAI && !message.startsWith('/')) {
      let aiQuery = message
        .replace(/از هوش مصنوعی بپرس|از AI بپرس|از چت جی پی تی|از کلود بپرس|بپرس|فاکس/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (aiQuery) {
        console.log(`🤖 Auto-converting to AI query: ${aiQuery}`);
        return await handleCliCommand(`/ask ${aiQuery}`, userId);
      }
    }
    
    // چک کردن درخواست‌های جستجو هوشمند
    const searchKeywords = ['سرچ کن', 'جستجو کن', 'از اینترنت', 'آب و هوا', 'اخبار', 'قیمت', 'وضعیت', 'پیش بینی'];
    const needsWebSearch = searchKeywords.some(keyword => message.includes(keyword));
    
    if (needsWebSearch && !message.startsWith('/')) {
      // تبدیل پیام به دستور /web
      let webQuery = message
        .replace(/سرچ کن|جستجو کن|از اینترنت|بگو|فاکس/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (webQuery) {
        console.log(`🤖 Auto-converting to web search: ${webQuery}`);
        return await handleCliCommand(`/web ${webQuery}`, userId);
      }
    }
    
    // فقط برای سوالات خیلی ساده از دیتاست استفاده کن
    const datasetResponse = datasetLearning.findResponse(message);
    if (datasetResponse) {
      let aiResponse = datasetResponse;
      
      // شخصی‌سازی پاسخ دیتاست
      aiResponse = personalProfile.personalizeResponse(aiResponse);
      aiResponse = foxAge.generateAgeBasedResponse(aiResponse);
      aiResponse = relationshipManager.personalizeResponseByRelationship(aiResponse, userId);
      
      // Update Fox growth
      foxAge.growFromInteraction(message, aiResponse);
      personalProfile.saveMemory(message, aiResponse, 2); // اهمیت بیشتر برای دیتاست
      
      return aiResponse;
    }
    
    // Get AI response from Ollama with timeout
    let aiResponse;
    try {
      console.log('🤖 Calling Ollama for:', message.substring(0, 50));
      const response = await axios.post('http://localhost:11434/api/generate', {
        model: 'qwen2:7b',
        prompt: `تو Fox هستی، دستیار هوش مصنوعی فارسی‌زبان حامد. همیشه به فارسی پاسخ بده و مفید باش.\n\nکاربر: ${message}\nFox:`,
        stream: false
      }, {
        timeout: 60000, // افزایش timeout به 1 دقیقه
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      aiResponse = response.data.response || 'متأسفم، نتونستم پاسخ بدم.';
      console.log('✅ Ollama response received:', aiResponse.substring(0, 50));
      
      // ثبت مکالمه برای یادگیری
      advancedLearning.recordConversation(message, aiResponse, userId);
      
      // ثبت پیام bot برای فیدبک
      feedbackSystem.recordBotMessage(userId, aiResponse);
      
      // ثبت برای امتیازدهی
      ratingSystem.recordMessageForRating(userId, message, aiResponse);
      
      // کش کردن پاسخ (با امتیاز پیش‌فرض)
      responseCache.cacheResponse(message, aiResponse, 6);
      
      // اطمینان از فارسی بودن پاسخ
      if (containsArabic(aiResponse)) {
        aiResponse = generateSmartFallback(message, userId);
      }
      
    } catch (ollamaError) {
      console.log('❌ Ollama error:', ollamaError.message);
      // اگر Ollama کند بود، پاسخ هوشمند بده
      aiResponse = generateSmartFallback(message, userId);
    }
    
    // Personalize response based on profile
    aiResponse = personalProfile.personalizeResponse(aiResponse);
    
    // Add age-based personality
    aiResponse = foxAge.generateAgeBasedResponse(aiResponse);
    
    // Personalize based on relationship
    aiResponse = relationshipManager.personalizeResponseByRelationship(aiResponse, userId);
    
    // ثبت پیام نهایی برای فیدبک
    feedbackSystem.recordBotMessage(userId, aiResponse);
    
    // Update Fox growth
    foxAge.growFromInteraction(message, aiResponse);
    
    // Save memory
    personalProfile.saveMemory(message, aiResponse, 1);
    
    // ذخیره در دیتابیس
    try {
      await database.saveConversation(userId, message, aiResponse, 1, 'general');
      
      // ذخیره/بروزرسانی کاربر
      const user = relationshipManager.relationships.get(userId);
      if (user) {
        await database.saveUser(userId, {
          name: user.name,
          relationship: user.relationship,
          trust_level: user.trust_level,
          personality_traits: personalProfile.userProfile.personality.traits,
          interests: personalProfile.userProfile.personality.interests
        });
      }
      
      // ذخیره رشد Fox
      const foxGrowthData = foxAge.getStatusReport();
      await database.saveFoxGrowth({
        age_days: foxGrowthData.age_days,
        intelligence_level: parseFloat(foxGrowthData.intelligence_level),
        experience_points: foxGrowthData.experience_points,
        wisdom: foxGrowthData.personality.wisdom,
        empathy: foxGrowthData.personality.empathy,
        knowledge: foxGrowthData.personality.knowledge,
        humor: foxGrowthData.personality.humor
      });
      
    } catch (dbError) {
      console.error('❌ Database save error:', dbError);
    }
    
    return aiResponse;
    
  } catch (error) {
    console.error('Ollama Error:', error.message);
    
    // Fallback with personality
    let fallback = `🦊 متأسفم، مشکل فنی پیش اومد. پیام شما "${message}" رو دریافت کردم.`;
    return relationshipManager.personalizeResponseByRelationship(fallback, userId);
  }
}

// Handle CLI commands
async function handleCliCommand(command, userId) {
  const cmd = command.toLowerCase().trim();
  
  // Basic info commands
  if (cmd === '/help') {
    return `🦊 **راهنمای Fox AI**

**📊 دستورات اطلاعات:**
• \`/help\` - این راهنما
• \`/status\` - وضعیت کامل سیستم  
• \`/dbstats\` - آمار دیتابیس
• \`/learning\` - آمار یادگیری پیشرفته
• \`/feedback\` - آمار فیدبک و اصلاحات
• \`/ratings\` - آمار امتیازدهی کاربران
• \`/cache\` - آمار کش پاسخ‌های موفق
• \`/behavior\` - تحلیل رفتار کاربران
• \`/analytics\` - گزارش تحلیلی کامل

**🌐 دستورات اینترنت:**
• \`/web <سوال>\` - جستجو در اینترنت
• \`/ask <سوال>\` - پرسش از هوش مصنوعی دیگر

**🔧 مدیریت API:**
• \`/aiconfig\` - وضعیت API ها
• \`/addapi\` - راهنمای اضافه کردن API
• \`/setkey <نوع> <key>\` - اضافه کردن API Key

**📁 مدیریت داده:**
• \`/import <فایل>\` - وارد کردن مکالمات JSON
• \`/datasets\` - آمار دیتاست‌ها
• \`/reload\` - بارگذاری مجدد دیتاست‌ها
• \`/deleteuser <نام>\` - پاک کردن کاربر

**⚙️ سیستم:**
• \`/restart\` - راه‌اندازی مجدد سرور

💡 **نکته:** می‌توانید بدون \`/\` هم صحبت کنید!
🤖 **مثال:** "از هوش مصنوعی بپرس..." یا "سرچ کن..."`;
  }  
  if (cmd === '/status') {
    try {
      // آمار واقعی از دیتابیس
      const dbStats = await database.getStats();
      const datasetStats = datasetLearning.getStats();
      
      return `🦊 **وضعیت Fox AI**

**🤖 سیستم:**
• مدل: qwen2:7b (Ollama)
• وضعیت: فعال و آماده
• یادگیری: فعال
• حافظه: فعال

**📊 آمار واقعی:**
• کل مکالمات: ${dbStats.total_conversations}
• کل کاربران: ${dbStats.total_users}
• پاسخ‌های یادگیری شده: ${dbStats.total_learned}
• کاربران آنلاین: ${memory.stats.activeUsers}
• دیتاست‌ها: ${datasetStats.totalDatasets}

**🧠 قابلیتها:**
• یادگیری هوشمند ✅
• حافظه دائمی ✅
• شخصیت تطبیقی ✅
• دسترسی اینترنت ✅
• پردازش دستورات ✅`;
    } catch (error) {
      return `❌ خطا در دریافت آمار: ${error.message}`;
    }
  }
  
  if (cmd === '/memory') {
    const recentConversations = memory.conversations.slice(-5);
    let memoryText = `🧠 **حافظه Fox AI**\n\n**آخرین مکالمات:**\n`;
    
    recentConversations.forEach((conv, index) => {
      const time = new Date(conv.timestamp).toLocaleTimeString('fa-IR');
      memoryText += `\n${index + 1}. [${time}]\n`;
      memoryText += `   👤 کاربر: ${conv.user.substring(0, 50)}...\n`;
      memoryText += `   🦊 Fox: ${conv.bot.substring(0, 50)}...\n`;
    });
    
    return memoryText;
  }
  
  if (cmd === '/models') {
    return `🤖 **مدل‌های موجود:**

**فعال:**
• qwen2:7b - مدل اصلی (Ollama) ✅

**قابلیت‌ها:**
• پردازش متن فارسی
• یادگیری از مکالمات
• پاسخ‌دهی هوشمند
• درک زمینه مکالمه`;
  }
  
  if (cmd === '/learning') {
    const learningStats = advancedLearning.getLearningStats();
    
    return `🧠 **آمار یادگیری پیشرفته Fox:**

**📊 آمار کلی:**
• کل مکالمات یادگیری شده: ${learningStats.totalConversations}
• میانگین کیفیت پاسخ‌ها: ${learningStats.avgQuality}/10
• حافظه زمینه فعال: ${learningStats.contextSize} مکالمه

**🎯 الگوهای یادگیری شده:**
${learningStats.patterns.map(p => 
  `• ${p.pattern}: ${p.count} بار (کیفیت: ${p.avgQuality.toFixed(1)}/10)`
).join('\n')}

**🚀 قابلیت‌های فعال:**
• یادگیری از مکالمات ✅
• ارزیابی کیفیت پاسخ ✅  
• حافظه زمینه ✅
• بهبود مداوم ✅

🦊 من مداوم از مکالمات شما یاد می‌گیرم و بهتر می‌شم!`;
  }
  
  if (cmd === '/feedback') {
    const feedbackStats = feedbackSystem.getCorrectionStats();
    
    return `📝 **آمار فیدبک و اصلاحات:**

**📊 آمار کلی:**
• کل اصلاحات: ${feedbackStats.total}
• میانگین کیفیت اصلاحات: ${feedbackStats.avgQuality}/10

**🎯 انواع فیدبک:**
${Object.entries(feedbackStats.types).map(([type, count]) => 
  `• ${type}: ${count} بار`
).join('\n') || 'هنوز فیدبکی ثبت نشده'}

**📋 نحوه استفاده:**
• "دیگه [متن] نگو" - حذف متن
• "به جای [قدیم] بگو [جدید]" - جایگزینی
• "[متن] رو اضافه کن" - اضافه کردن
• "مودبانه تر باش" - تغییر لحن
• "کوتاه تر بنویس" - تغییر طول

🦊 با فیدبک شما بهتر می‌شم!`;
  }
  
  if (cmd === '/ratings') {
    const ratingStats = ratingSystem.getRatingStats();
    
    return `⭐ **آمار امتیازدهی کاربران:**

**📊 آمار کلی:**
• کل امتیازات: ${ratingStats.total}
• میانگین امتیاز: ${ratingStats.average}/10

**📈 توزیع امتیازات:**
• عالی (9-10): ${ratingStats.distribution.excellent}
• خوب (7-8): ${ratingStats.distribution.good}  
• متوسط (5-6): ${ratingStats.distribution.average}
• ضعیف (1-4): ${ratingStats.distribution.poor}

**📋 نحوه امتیازدهی:**
• 👍 یا "خوب بود" - امتیاز مثبت
• 👎 یا "بد بود" - امتیاز منفی
• 👌 یا "عالی" - امتیاز فوق‌العاده
• 😐 یا "متوسط" - امتیاز متوسط

🦊 امتیاز شما به بهبود من کمک می‌کنه!`;
  }
  
  if (cmd === '/cache') {
    const cacheStats = responseCache.getCacheStats();
    
    return `📋 **آمار کش پاسخ‌های موفق:**

**📊 آمار کلی:**
• کل پاسخ‌های کش شده: ${cacheStats.total}
• کل استفاده‌ها: ${cacheStats.totalHits}
• میانگین امتیاز: ${cacheStats.avgRating}/10

**🎯 پربازدیدترین پاسخ‌ها:**
${cacheStats.topHits.map(hit => 
  `• ${hit.question} (${hit.hits} بار، امتیاز: ${hit.rating})`
).join('\n') || 'هنوز پاسخی کش نشده'}

**📈 توزیع الگوها:**
${Object.entries(cacheStats.patterns).map(([pattern, count]) => 
  `• ${pattern}: ${count} پاسخ`
).join('\n') || 'هنوز الگویی شناسایی نشده'}

🦊 کش باعث پاسخ‌های سریع‌تر و بهتر می‌شه!`;
  }
  
  if (cmd === '/behavior') {
    const behaviorStats = behaviorAnalyzer.getBehaviorStats();
    
    return `👤 **تحلیل رفتار کاربران:**

**📊 آمار کلی:**
• کل کاربران: ${behaviorStats.totalUsers}
• میانگین تعاملات: ${behaviorStats.avgInteractions}
• کاربران فعال: ${behaviorStats.activeUsers}

**🎯 موضوعات محبوب:**
${behaviorStats.topTopics.map(topic => 
  `• ${topic.topic}: ${topic.count} بار`
).join('\n') || 'هنوز موضوعی شناسایی نشده'}

**🔍 قابلیت‌های تحلیل:**
• تشخیص سبک نوشتار
• تحلیل موضوعات علاقه
• بررسی زمان‌های فعالیت
• شخصی‌سازی پاسخ‌ها

🦊 از رفتار شما یاد می‌گیرم تا بهتر خدمت کنم!`;
  }
  
  if (cmd === '/analytics') {
    const report = analyticsEngine.generateComprehensiveReport();
    
    return `📊 **گزارش تحلیلی کامل Fox AI:**

**🎯 خلاصه کلی:**
• کل مکالمات: ${report.overview.totalConversations}
• کل امتیازات: ${report.overview.totalRatings}
• پاسخ‌های کش شده: ${report.overview.cachedResponses}
• کاربران فعال: ${report.overview.activeUsers}

**📈 عملکرد:**
• کیفیت پاسخ: ${report.overview.avgResponseQuality}/10
• رضایت کاربر: ${report.overview.avgUserRating}/10
• نرخ موفقیت کش: ${report.overview.cacheHitRate}%

**🔄 روندها:**
• روند کیفیت: ${report.trends.qualityTrend}
• روند یادگیری: ${report.learning.learningTrend}
• عملکرد کلی: ${report.trends.performanceTrend}

**💡 توصیه‌ها:**
${report.recommendations.map(rec => 
  `• ${rec.message}`
).join('\n') || 'همه چیز عالی پیش می‌ره! 🎉'}

🦊 این آمار به بهبود مداوم من کمک می‌کنه!`;
  }
  
  if (cmd === '/learned') {
    return `📚 **آمار یادگیری:**

• کل تعاملات: ${memory.stats.totalMessages}
• مکالمات ذخیره شده: ${memory.conversations.length}
• الگوهای یادگیری شده: فعال
• حافظه طولانی مدت: فعال

🧠 من از هر مکالمه یاد می‌گیرم و بهتر می‌شم!`;
  }
  
  // Mood commands
  if (cmd === '/mood') {
    return `😊 **حالت فعلی Fox:**

• خوشحالی: 8/10 😄
• انرژی: 9/10 ⚡
• کنجکاوی: 10/10 🤔
• دوستانه: 9/10 🤝

**برای تغییر حالت:**
/happy, /sad, /excited, /serious`;
  }
  
  if (cmd === '/happy') {
    return `😄 حالت خوشحالی فعال شد! حالا خیلی شاد و پرانرژی هستم! 🎉`;
  }
  
  if (cmd === '/sad') {
    return `😔 حالت غمگین فعال شد. حالا آرام‌تر و متفکرانه‌تر صحبت می‌کنم...`;
  }
  
  if (cmd === '/excited') {
    return `🤩 وای چه هیجان‌انگیز! حالت پرانرژی فعال شد! بیا کارهای جالب انجام بدیم! ⚡`;
  }
  
  if (cmd === '/serious') {
    return `😐 حالت جدی فعال شد. حالا متمرکز و حرفه‌ای صحبت می‌کنم.`;
  }
  
  // User management
  if (cmd === '/users') {
    return `👥 **کاربران سیستم:**

• کاربر فعلی: ${userId}
• وضعیت: آنلاین
• سطح دسترسی: کامل

**قابلیت‌ها:**
• تشخیص خودکار کاربر
• حافظه جداگانه برای هر کاربر
• شخصی‌سازی بر اساس سبک`;
  }
  
  // Management commands
  if (cmd === '/clear') {
    return `🗑️ چت پاک شد! ولی حافظه من سالم باقی مونده 😊`;
  }
  
  if (cmd === '/new') {
    return `🆕 مکالمه جدید شروع شد! سلام دوباره! چطور میتونم کمکت کنم؟ 🦊`;
  }
  
  if (cmd === '/profile') {
    const profile = personalProfile.userProfile;
    return `👤 **پروفایل شخصی:**

**نام:** ${(relationshipManager.relationships.get(userId) || relationshipManager.relationships.get('master_hamed')).name}
**وضعیت:** ${userId === 'master_hamed' || !relationshipManager.relationships.has(userId) ? '👑 خالق و مستر اصلی' : `👥 ${relationshipManager.relationships.get(userId).relationship} حامد`}
**در حال صحبت با:** ${(relationshipManager.relationships.get(userId) || relationshipManager.relationships.get('master_hamed')).name}
**تعداد تعامل:** ${profile.interaction_count}
**اولین ملاقات:** ${profile.first_met.toLocaleDateString('fa-IR')}

**شخصیت:**
• ویژگی‌ها: ${profile.personality.traits.join(', ') || 'در حال تشخیص...'}
• علایق: ${profile.personality.interests.join(', ') || 'در حال کشف...'}

**خاطرات مهم:** ${profile.memories.length} خاطره ذخیره شده`;
  }
  
  if (cmd === '/age') {
    const ageData = foxAge.getStatusReport();
    return `🦊 **وضعیت سنی Fox:**

**سن:** ${ageData.age_days} روز (معادل ${ageData.age_equivalent_months} ماه)
**سطح هوش:** ${ageData.intelligence_level}/10
**امتیاز تجربه:** ${ageData.experience_points}

**رشد شخصیت:**
• حکمت: ${ageData.personality.wisdom.toFixed(1)}/10
• همدلی: ${ageData.personality.empathy.toFixed(1)}/10
• دانش: ${ageData.personality.knowledge.toFixed(1)}/10
• شوخ‌طبعی: ${ageData.personality.humor.toFixed(1)}/10

**دستاوردهای اخیر:**
${ageData.recent_milestones.map(m => `• ${m.description}`).join('\n') || 'هیچ دستاورد جدیدی نیست'}`;
  }
  
  if (cmd.startsWith('/deleteuser ')) {
    const userName = cmd.substring(12).trim();
    if (!userName) {
      return `❌ **خطا:** نام کاربر را مشخص کنید\n\n**مثال:** /deleteuser امیر`;
    }
    
    // پیدا کردن کاربر بر اساس نام
    let userIdToDelete = null;
    for (const [userId, user] of relationshipManager.relationships.entries()) {
      if (user.name === userName) {
        userIdToDelete = userId;
        break;
      }
    }
    
    if (!userIdToDelete) {
      return `❌ کاربر "${userName}" پیدا نشد.\n\nبرای دیدن لیست کاربران: /relationships`;
    }
    
    if (userIdToDelete === 'master_hamed') {
      return `❌ نمی‌توانید حامد (مستر اصلی) را پاک کنید!`;
    }
    
    // پاک کردن کاربر از حافظه
    relationshipManager.relationships.delete(userIdToDelete);
    
    // پاک کردن از دیتابیس
    try {
      await database.deleteUser(userIdToDelete);
      console.log(`🗑️ User ${userName} deleted from database`);
      
      // پاک کردن بر اساس نام هم (برای اطمینان)
      await database.db.run(`DELETE FROM users WHERE name = ?`, [userName]);
      console.log(`🗑️ User ${userName} deleted by name from users table`);
    } catch (dbError) {
      console.error('❌ Database deletion error:', dbError);
    }
    
    return `✅ کاربر "${userName}" با موفقیت پاک شد.\n\n🗑️ تمام اطلاعات، تعاملات و شخصیت این کاربر از دیتابیس حذف شد.`;
  }
  
  if (cmd === '/relationships') {
    const report = relationshipManager.getRelationshipsReport();
    return `👥 **گزارش روابط:**

**کاربر اصلی:** ${report.main_user}
**تعداد کل افراد:** ${report.total_users}

**لیست روابط:**
${report.relationships.map(r => 
  `• ${r.name} (${r.relationship}) - ${r.interactions} تعامل - اعتماد: ${r.trust_level}/10`
).join('\n')}`;
  }
  
  if (cmd === '/datasets') {
    const stats = datasetLearning.getStats();
    return `📚 **آمار دیتاست‌ها:**

**تعداد دیتاست‌ها:** ${stats.totalDatasets}
**کل پاسخ‌های یادگیری شده:** ${stats.totalResponses}

**دیتاست‌های بارگذاری شده:**
${stats.datasets.map(d => 
  `• ${d.name}: ${d.entries} ورودی`
).join('\n')}

🧠 Fox از این دیتاست‌ها یاد گرفته و پاسخ‌های بهتری می‌ده!`;
  }
  
  if (cmd.startsWith('/import ')) {
    const filename = cmd.substring(8).trim();
    if (!filename) {
      return `❌ **خطا:** نام فایل را مشخص کنید\n\n**مثال:** /import conversations.json\n\n**فرمت فایل JSON:**\n\`\`\`json\n[\n  {\n    "user": "سلام",\n    "bot": "سلام! چطوری؟"\n  },\n  {\n    "user": "خوبم تو چطوری؟",\n    "bot": "منم عالیم، ممنون!"\n  }\n]\n\`\`\``;
    }
    
    const fs = require('fs');
    const path = require('path');
    
    try {
      // جستجو در چند مسیر مختلف
      const possiblePaths = [
        path.join(__dirname, filename),
        path.join(__dirname, '..', filename),
        path.join(__dirname, '..', 'data', filename),
        path.join(__dirname, '..', 'datasets', filename)
      ];
      
      let filePath = null;
      for (const p of possiblePaths) {
        if (fs.existsSync(p)) {
          filePath = p;
          break;
        }
      }
      
      if (!filePath) {
        return `❌ **فایل پیدا نشد:** ${filename}\n\n**مسیرهای جستجو شده:**\n• web-node/${filename}\n• ${filename}\n• data/${filename}\n• datasets/${filename}\n\n💡 فایل را در یکی از این مسیرها قرار دهید.`;
      }
      
      // خواندن فایل JSON
      const jsonData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      if (!Array.isArray(jsonData)) {
        return `❌ **فرمت نادرست:** فایل باید آرایه‌ای از مکالمات باشد`;
      }
      
      let imported = 0;
      let errors = 0;
      
      // وارد کردن مکالمات
      for (const conversation of jsonData) {
        try {
          if (conversation.user && conversation.bot) {
            await database.saveConversation('imported_user', conversation.user, conversation.bot, 1, 'imported');
            imported++;
          } else {
            errors++;
          }
        } catch (error) {
          errors++;
          console.log('❌ Import error:', error.message);
        }
      }
      
      return `✅ **وارد کردن مکالمات تکمیل شد!**

**📊 آمار:**
• کل مکالمات در فایل: ${jsonData.length}
• موفقیت‌آمیز: ${imported}
• خطا: ${errors}

**📁 فایل:** ${filename}
**📍 مسیر:** ${filePath}

🧠 **Fox حالا از این مکالمات یاد گرفته و باهوش‌تر شده!**

💡 برای دیدن آمار جدید: \`/dbstats\``;
      
    } catch (error) {
      return `❌ **خطا در وارد کردن:** ${error.message}\n\n💡 بررسی کنید:\n• فایل JSON معتبر باشد\n• فرمت درست باشد\n• دسترسی به فایل وجود داشته باشد`;
    }
  }
  
  if (cmd === '/restart') {
    console.log('🔄 Restart requested by user');
    
    // پیام تأیید
    setTimeout(() => {
      console.log('🔄 Restarting Fox AI server...');
      process.exit(0); // خروج از process - start-node.sh دوباره راه‌اندازی می‌کنه
    }, 1000);
    
    return `🔄 **ریست سیستم Fox AI:**

✅ درخواست ریست دریافت شد
⏳ سرور در حال راه‌اندازی مجدد...
🦊 Fox تا چند ثانیه دیگر برمی‌گرده!

💡 صفحه را refresh کنید اگر قطع شد.`;
  }
  
  if (cmd === '/addapi') {
    return `🔑 **اضافه کردن API هوش مصنوعی:**

**مرحله 1:** API Key خود را ارسال کنید:
\`/setkey [نوع AI] [API Key]\`

**انواع AI موجود:**
• \`openai\` - ChatGPT
• \`anthropic\` - Claude  
• \`google\` - Gemini
• \`baidu\` - ERNIE (نیاز به secret_key هم)
• \`alibaba\` - Qwen
• \`zhipu\` - GLM
• \`moonshot\` - Moonshot

**مثال:**
\`/setkey openai sk-your-openai-key-here\`
\`/setkey baidu your-client-id your-client-secret\`

💡 بعد از اضافه کردن، API خودکار فعال می‌شود!`;
  }
  
  if (cmd.startsWith('/setkey ')) {
    const parts = cmd.substring(8).trim().split(' ');
    if (parts.length < 2) {
      return `❌ **خطا:** فرمت نادرست\n\n**درست:** /setkey [نوع AI] [API Key]\n**مثال:** /setkey openai sk-your-key-here`;
    }
    
    const aiType = parts[0].toLowerCase();
    const apiKey = parts[1];
    const secretKey = parts[2]; // برای baidu
    
    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(__dirname, 'ai_config.json');
    
    try {
      let config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      
      if (!config[aiType]) {
        return `❌ **نوع AI نامعتبر:** ${aiType}\n\n**انواع معتبر:** openai, anthropic, google, baidu, alibaba, zhipu, moonshot`;
      }
      
      // اضافه کردن API key
      config[aiType].api_key = apiKey;
      if (secretKey && aiType === 'baidu') {
        config[aiType].secret_key = secretKey;
      }
      config[aiType].enabled = true;
      
      // ذخیره فایل
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
      
      return `✅ **API با موفقیت اضافه شد!**

**نوع AI:** ${aiType.toUpperCase()}
**مدل:** ${config[aiType].model}
**وضعیت:** ✅ فعال

🤖 حالا می‌توانید از دستور \`/ask\` استفاده کنید!
💡 برای تست: \`/ask سلام\`

⚠️ **نکته:** سرور را restart کنید تا تغییرات اعمال شود.`;
      
    } catch (error) {
      return `❌ **خطا در ذخیره:** ${error.message}`;
    }
  }
  
  if (cmd === '/aiconfig') {
    const fs = require('fs');
    const path = require('path');
    const configPath = path.join(__dirname, 'ai_config.json');
    
    try {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      
      let status = `🤖 **تنظیمات API هوش مصنوعی:**\n\n`;
      
      Object.keys(config).forEach(provider => {
        const providerConfig = config[provider];
        const hasKey = providerConfig.api_key && providerConfig.api_key.length > 0;
        const status_icon = providerConfig.enabled && hasKey ? '✅' : '❌';
        
        status += `**${provider.toUpperCase()}:**\n`;
        status += `• وضعیت: ${status_icon} ${providerConfig.enabled ? 'فعال' : 'غیرفعال'}\n`;
        status += `• مدل: ${providerConfig.model}\n`;
        status += `• API Key: ${hasKey ? '✅ تنظیم شده' : '❌ تنظیم نشده'}\n\n`;
      });
      
      status += `🔧 **برای تنظیم:**\n`;
      status += `1. فایل web-node/ai_config.json را ویرایش کنید\n`;
      status += `2. API key خود را اضافه کنید\n`;
      status += `3. enabled را true کنید\n`;
      status += `4. سرور را restart کنید`;
      
      return status;
      
    } catch (error) {
      return `❌ خطا در خواندن تنظیمات: ${error.message}`;
    }
  }
  
  if (cmd.startsWith('/ask ')) {
    const question = cmd.substring(5).trim();
    if (!question) {
      return `❌ **خطا:** لطفاً سوال خود را بنویسید\n\n**مثال:** /ask چطور برنامه‌نویسی یاد بگیرم؟`;
    }
    
    try {
      console.log(`🤖 Asking other AI: ${question}`);
      const aiResponse = await askOtherAI(question);
      
      return `🤖 **پاسخ از هوش مصنوعی دیگر:**\n\n**سوال:** ${question}\n\n**پاسخ:**\n${aiResponse}\n\n💡 این پاسخ از یک هوش مصنوعی خارجی دریافت شده است.`;
      
    } catch (error) {
      console.log('❌ AI API error:', error.message);
      return `❌ **خطا در ارتباط با هوش مصنوعی:**\n\nمتأسفانه نتوانستم از هوش مصنوعی دیگری بپرسم.\n\n💡 **پیشنهاد:** سوال را مستقیماً از من بپرسید یا از سایت‌های ChatGPT، Claude استفاده کنید.`;
    }
  }
  
  if (cmd.startsWith('/web ')) {
    const query = cmd.substring(5).trim();
    if (!query) {
      return `❌ **خطا:** لطفاً سوال خود را بنویسید\n\n**مثال:** /web آب و هوای تهران`;
    }
    
    try {
      console.log(`🌐 Web search for: ${query}`);
      const searchResults = await searchWeb(query);
      
      if (searchResults.length === 0) {
        // Fallback با لینک مفید
        const googleLink = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        return `🌐 **جستجو در اینترنت برای "${query}":**

🔍 متأسفانه نتوانستم مستقیماً نتیجه پیدا کنم، ولی می‌توانید از لینک‌های زیر استفاده کنید:

🔗 **Google Search:** ${googleLink}

💡 **پیشنهاد:** سعی کنید کلمات کلیدی ساده‌تر استفاده کنید.`;
      }
      
      let response = `🌐 **نتایج جستجو برای "${query}":**\n\n`;
      
      searchResults.slice(0, 3).forEach((result, index) => {
        response += `**${index + 1}. ${result.title}**\n`;
        response += `${result.snippet}\n`;
        response += `🔗 ${result.url}\n\n`;
      });
      
      response += `💡 اطلاعات از اینترنت جمع‌آوری شده است.`;
      return response;
      
    } catch (error) {
      console.log('❌ Web search error:', error.message);
      return `❌ **خطا در جستجو:** ${error.message}\n\n💡 لطفاً دوباره تلاش کنید.`;
    }
  }
  
  if (cmd.startsWith('/search ')) {
    const topic = cmd.substring(8);
    const results = datasetLearning.searchByTopic(topic);
    
    if (results.length === 0) {
      return `🔍 هیچ نتیجه‌ای برای "${topic}" پیدا نشد.`;
    }
    
    return `🔍 **نتایج جستجو برای "${topic}":**

${results.map((r, i) => 
  `${i + 1}. **سوال:** ${r.question}\n   **پاسخ:** ${r.answer}`
).join('\n\n')}`;
  }
  
  if (cmd === '/reload') {
    datasetLearning.reloadDatasets();
    return `🔄 **بارگذاری مجدد دیتاست‌ها:**

✅ تمام دیتاست‌ها مجدداً بارگذاری شدند!
📚 دیتاست‌های جدید شناسایی و اضافه شدند
🧠 Fox از اطلاعات جدید یاد گرفت

برای دیدن آمار جدید: /datasets`;
  }
  
  if (cmd === '/dbstats') {
    try {
      const stats = await database.getStats();
      return `📊 **آمار دیتابیس:**

**💾 SQLite Database فعال**
• کل مکالمات: ${stats.total_conversations}
• کل کاربران: ${stats.total_users}  
• پاسخ‌های یادگیری شده: ${stats.total_learned}

**📍 مسیر:** data/database/personal_ai.db
**✅ وضعیت:** متصل و فعال`;
    } catch (error) {
      return `❌ خطا در دریافت آمار دیتابیس: ${error.message}`;
    }
  }
  
  if (cmd === '/history') {
    try {
      const conversations = await database.getRecentConversations(userId, 5);
      if (conversations.length === 0) {
        return `📜 **تاریخچه مکالمات:**\n\nهنوز مکالمه‌ای ذخیره نشده!`;
      }
      
      return `📜 **آخرین مکالمات:**\n\n${conversations.map((conv, i) => 
        `${i + 1}. [${new Date(conv.timestamp).toLocaleString('fa-IR')}]\n` +
        `   👤 شما: ${conv.user_message.substring(0, 50)}...\n` +
        `   🦊 Fox: ${conv.bot_response.substring(0, 50)}...`
      ).join('\n\n')}`;
    } catch (error) {
      return `❌ خطا در دریافت تاریخچه: ${error.message}`;
    }
  }
}

// Simple AI responses
const responses = {
  'سلام': 'سلام! چطوری؟ 🦊',
  'حالت چطوره': 'عالی هستم! تو چطوری؟',
  'چه خبر': 'همه چی خوبه! تو چه خبر؟',
  'تست': 'تست موفق! 🎉',
  'fox': 'بله، من Fox هستم! 🦊',
  'کمک': 'چطور می‌تونم کمکت کنم؟',
  'خداحافظ': 'خداحافظ! مراقب خودت باش! 👋',
  'وقت': `الان ساعت ${new Date().toLocaleTimeString('fa-IR')} است`,
  'تاریخ': `امروز ${new Date().toLocaleDateString('fa-IR')} است`
};

function getResponse(message) {
  if (!message || typeof message !== 'string') {
    return 'متوجه نشدم! می‌تونی واضح‌تر بگی؟ 🤔';
  }
  
  const msg = message.toLowerCase().trim();
  
  // Simple responses
  const responses = {
    'سلام': 'سلام! چطوری؟ 🦊',
    'حالت چطوره': 'عالی هستم! تو چطوری؟',
    'چه خبر': 'همه چی خوبه! تو چه خبر؟',
    'تست': 'تست موفق! 🎉',
    'fox': 'بله، من Fox هستم! 🦊',
    'کمک': 'چطور می‌تونم کمکت کنم؟',
    'خداحافظ': 'خداحافظ! مراقب خودت باش! 👋',
    'وقت': `الان ساعت ${new Date().toLocaleTimeString('fa-IR')} است`,
    'تاریخ': `امروز ${new Date().toLocaleDateString('fa-IR')} است`
  };
  
  // Check for matches
  for (const [key, value] of Object.entries(responses)) {
    if (msg.includes(key)) {
      return value;
    }
  }
  
  // Default responses
  const defaults = [
    'جالب بود! بیشتر بگو 🤔',
    'متوجه شدم! چیز دیگه‌ای هم داری؟',
    'خیلی خوب! ادامه بده',
    'فهمیدم! چه سوال دیگه‌ای داری؟',
    'عالی! چیز دیگه‌ای می‌خوای بدونی؟'
  ];
  
  return defaults[Math.floor(Math.random() * defaults.length)];
}

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index_complete.html'));
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  const response = await getOllamaResponse(message, 'api_user');
  
  // Save to memory
  memory.conversations.push({
    timestamp: new Date().toISOString(),
    user: message,
    bot: response
  });
  memory.stats.totalMessages++;
  
  // Save to database
  try {
    await database.saveConversation('api_user', message, response, 1, 'api');
  } catch (error) {
    console.log('❌ Error saving to database:', error.message);
  }
  
  res.json({ response });
});

// Real stats endpoint
app.get('/api/real-stats', async (req, res) => {
  try {
    const dbStats = await database.getStats();
    const datasetStats = datasetLearning.getStats();
    
    res.json({
      totalConversations: dbStats.total_conversations,
      totalUsers: dbStats.total_users,
      totalLearned: dbStats.total_learned,
      totalDatasets: datasetStats.totalDatasets,
      activeUsers: memory.stats.activeUsers,
      foxAgeMonths: foxAge.getAgeInMonths(),
      foxAgeText: foxAge.getAgeText()
    });
  } catch (error) {
    res.json({
      totalConversations: 0,
      totalUsers: 0,
      totalLearned: 0,
      totalDatasets: 0,
      activeUsers: memory.stats.activeUsers
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    backend_available: true,
    web_interface: 'active',
    llm_available: true,
    models: ['simple_responses'],
    stats: memory.stats
  });
});

app.get('/api/stats', (req, res) => {
  res.json({
    totalConversations: memory.conversations.length,
    totalMessages: memory.stats.totalMessages,
    activeUsers: memory.stats.activeUsers,
    last10Messages: memory.conversations.slice(-10)
  });
});

// WebSocket handling
io.on('connection', (socket) => {
  console.log('🔗 User connected:', socket.id);
  memory.stats.activeUsers++;
  
  socket.on('message', async (data) => {
    try {
      console.log('📥 پیام دریافت شد:', data?.message);
      const message = data?.message || '';
      if (!message) {
        socket.emit('response', { response: 'پیام خالی دریافت شد!' });
        return;
      }
      
      const response = await getOllamaResponse(message, socket.id);
      
      // Save to memory
      memory.conversations.push({
        timestamp: new Date().toISOString(),
        user: message,
        bot: response,
        socketId: socket.id
      });
      memory.stats.totalMessages++;
      
      // Send response back
      console.log('📤 ارسال پاسخ به فرانت:', response.substring(0, 50) + '...');
      
      // چک کردن اتصال قبل از ارسال
      if (socket.connected) {
        socket.emit('response', { response });
        console.log('✅ پاسخ با موفقیت ارسال شد');
      } else {
        console.log('❌ Socket قطع شده، پاسخ ارسال نشد');
      }
    } catch (error) {
      console.error('❌ WebSocket error:', error);
      socket.emit('response', { response: 'خطا در پردازش پیام!' });
    }
  });
  
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
    memory.stats.activeUsers = Math.max(0, memory.stats.activeUsers - 1);
  });
  
  socket.on('error', (error) => {
    console.error('❌ Socket error:', error);
  });
});

const PORT = process.env.PORT || 4444;

server.listen(PORT, '0.0.0.0', () => {
  console.log('🦊 Fox AI - Node.js Web Server');
  console.log('=' .repeat(40));
  console.log(`🌐 Server: http://localhost:${PORT}`);
  console.log('⚡ WebSocket enabled');
  console.log('📱 Mobile friendly');
  console.log('🚀 Ultra fast Node.js');
  console.log('⏹️  Press Ctrl+C to stop');
  console.log('-'.repeat(40));
});
