const fs = require('fs');

// Read the server.js file
let content = fs.readFileSync('server.js', 'utf8');

// Replace dataset logic
const oldDatasetLogic = `    // فقط برای سوالات خیلی ساده از دیتاست استفاده کن
    const datasetResponse = datasetLearning.findResponse(message);
    if (datasetResponse) {
      let aiResponse = datasetResponse;
      
      // شخصیسازی پاسخ دیتاست
      aiResponse = personalProfile.personalizeResponse(aiResponse);
      aiResponse = foxAge.generateAgeBasedResponse(aiResponse);
      aiResponse = relationshipManager.personalizeResponseByRelationship(aiResponse, userId);
      
      // Update Fox growth
      foxAge.growFromInteraction(message, aiResponse);
      personalProfile.saveMemory(message, aiResponse, 2); // اهمیت بیشتر برای دیتاست
      
      return aiResponse;
    }`;

const newDatasetLogic = `    // فقط برای سوالات خیلی ساده از دیتاست استفاده کن
    const simpleGreetings = ['سلام', 'hi', 'hello', 'درود'];
    const isSimpleGreeting = simpleGreetings.some(greeting => 
      message.toLowerCase().trim() === greeting.toLowerCase()
    );
    
    if (isSimpleGreeting) {
      const datasetResponse = datasetLearning.findResponse(message);
      if (datasetResponse) {
        let aiResponse = personalProfile.personalizeResponse(datasetResponse);
        aiResponse = foxAge.generateAgeBasedResponse(aiResponse);
        return relationshipManager.personalizeResponseByRelationship(aiResponse, userId);
      }
    }`;

// Replace the logic
content = content.replace(oldDatasetLogic, newDatasetLogic);

// Improve Ollama prompt
const oldPrompt = `        prompt: \`تو Fox هستی، دستیار هوش مصنوعی فارسیزبان حامد. همیشه به فارسی پاسخ بده و مفید باش.\\n\\nکاربر: \${message}\\nFox:\`,
        stream: false`;

const newPrompt = `        prompt: \`تو Fox هستی، دستیار هوش مصنوعی فارسیزبان و باهوش حامد. 

ویژگی‌های تو:
- همیشه به فارسی پاسخ می‌دهی
- خلاق و مفصل هستی
- از دانش عمومی استفاده می‌کنی
- پاسخ‌های کامل و مفید می‌دهی
- شخصیت دوستانه و گرم داری
- سوالات پیچیده رو به خوبی تحلیل می‌کنی

کاربر: \${message}
Fox:\`,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          top_k: 40,
          repeat_penalty: 1.1,
          num_predict: 512
        }`;

content = content.replace(oldPrompt, newPrompt);

// Write back
fs.writeFileSync('server.js', content);
console.log('✅ Server.js updated successfully!');
console.log('🔄 Please restart the server to apply changes');
