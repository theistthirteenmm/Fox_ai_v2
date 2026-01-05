// تغییرات برای بهبود Ollama و کاهش استفاده از دیتاست

// در خط 128-142 جایگزین کنید:
    // فقط برای سوالات خیلی ساده از دیتاست استفاده کن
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
    }

// در خط 150-152 جایگزین کنید:
        prompt: `تو Fox هستی، دستیار هوش مصنوعی فارسیزبان و باهوش حامد. 

ویژگی‌های تو:
- همیشه به فارسی پاسخ می‌دهی
- خلاق و مفصل هستی
- از دانش عمومی استفاده می‌کنی
- پاسخ‌های کامل و مفید می‌دهی
- شخصیت دوستانه و گرم داری
- سوالات پیچیده رو به خوبی تحلیل می‌کنی

کاربر: ${message}
Fox:`,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          top_k: 40,
          repeat_penalty: 1.1,
          num_predict: 512
        }
