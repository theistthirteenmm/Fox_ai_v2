// Voice System for Fox AI
class VoiceSystem {
  constructor() {
    this.isRecording = false;
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.initSpeechRecognition();
  }

  // راه‌اندازی تشخیص گفتار
  initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'fa-IR'; // فارسی
      
      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        this.onSpeechResult(transcript);
      };
      
      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        this.stopRecording();
      };
      
      this.recognition.onend = () => {
        this.stopRecording();
      };
    }
  }

  // شروع ضبط صدا
  startRecording() {
    if (!this.recognition) {
      alert('مرورگر شما از تشخیص گفتار پشتیبانی نمی‌کند');
      return;
    }

    this.isRecording = true;
    this.updateRecordButton(true);
    
    try {
      this.recognition.start();
    } catch (error) {
      console.error('Error starting recognition:', error);
      this.stopRecording();
    }
  }

  // توقف ضبط صدا
  stopRecording() {
    this.isRecording = false;
    this.updateRecordButton(false);
    
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  // نتیجه تشخیص گفتار
  onSpeechResult(text) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
      messageInput.value = text;
      // ارسال خودکار پیام
      sendMessage();
    }
  }

  // تبدیل متن به گفتار
  speakText(text, lang = 'fa-IR') {
    if (!this.synthesis) {
      console.error('Text-to-speech not supported');
      return;
    }

    // توقف گفتار قبلی
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    // انتخاب صدای فارسی اگر موجود باشد
    const voices = this.synthesis.getVoices();
    const persianVoice = voices.find(voice => 
      voice.lang.includes('fa') || voice.lang.includes('persian')
    );
    
    if (persianVoice) {
      utterance.voice = persianVoice;
    }

    utterance.onstart = () => {
      this.updateSpeakButton(true);
    };

    utterance.onend = () => {
      this.updateSpeakButton(false);
    };

    this.synthesis.speak(utterance);
  }

  // توقف گفتار
  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.updateSpeakButton(false);
    }
  }

  // بروزرسانی دکمه ضبط
  updateRecordButton(isRecording) {
    const recordBtn = document.getElementById('recordBtn');
    if (recordBtn) {
      recordBtn.innerHTML = isRecording ? '⏹️ توقف' : '🎤 ضبط';
      recordBtn.className = isRecording ? 'voice-btn recording' : 'voice-btn';
    }
  }

  // بروزرسانی دکمه گفتار
  updateSpeakButton(isSpeaking) {
    const speakBtn = document.getElementById('speakBtn');
    if (speakBtn) {
      speakBtn.innerHTML = isSpeaking ? '🔇 توقف' : '🔊 بخوان';
      speakBtn.className = isSpeaking ? 'voice-btn speaking' : 'voice-btn';
    }
  }

  // خواندن آخرین پاسخ Fox
  speakLastResponse() {
    const messages = document.querySelectorAll('.bot-message');
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      const text = lastMessage.textContent || lastMessage.innerText;
      this.speakText(text);
    }
  }
}

// ایجاد instance سیستم صوتی
const voiceSystem = new VoiceSystem();

// توابع global برای استفاده در HTML
function toggleRecording() {
  if (voiceSystem.isRecording) {
    voiceSystem.stopRecording();
  } else {
    voiceSystem.startRecording();
  }
}

function toggleSpeaking() {
  if (voiceSystem.synthesis.speaking) {
    voiceSystem.stopSpeaking();
  } else {
    voiceSystem.speakLastResponse();
  }
}

// خواندن خودکار پاسخ‌های جدید Fox
function autoSpeakResponse(text) {
  // فقط اگر کاربر تنظیمات خودکار را فعال کرده باشد
  const autoSpeak = localStorage.getItem('autoSpeak') === 'true';
  if (autoSpeak) {
    setTimeout(() => {
      voiceSystem.speakText(text);
    }, 500);
  }
}
