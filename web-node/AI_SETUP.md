# 🤖 راهنمای تنظیم API هوش مصنوعی

## 📋 فایل تنظیمات
فایل `web-node/ai_config.json` را ویرایش کنید:

## 🔑 OpenAI (ChatGPT)
```json
{
  "openai": {
    "api_key": "sk-your-openai-key-here",
    "model": "gpt-3.5-turbo",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://platform.openai.com
2. ثبت‌نام کن
3. API Keys بساز
4. کپی کن و در فایل قرار بده

## 🔑 Anthropic (Claude)
```json
{
  "anthropic": {
    "api_key": "sk-ant-your-key-here",
    "model": "claude-3-haiku-20240307",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://console.anthropic.com
2. ثبت‌نام کن
3. API Key بساز

## 🔑 Google (Gemini)
```json
{
  "google": {
    "api_key": "your-google-api-key",
    "model": "gemini-pro",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://makersuite.google.com
2. API Key بساز

## 🇨🇳 هوش مصنوعی‌های چینی

### 🔑 Baidu ERNIE (رایگان محدود)
```json
{
  "baidu": {
    "api_key": "your-client-id",
    "secret_key": "your-client-secret",
    "model": "ernie-bot-turbo",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://cloud.baidu.com/product/wenxinworkshop
2. ثبت‌نام کن
3. Client ID و Secret بساز

### 🔑 Alibaba Qwen (رایگان محدود)
```json
{
  "alibaba": {
    "api_key": "your-dashscope-key",
    "model": "qwen-turbo",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://dashscope.aliyun.com
2. ثبت‌نام کن
3. API Key بساز

### 🔑 Zhipu GLM (رایگان محدود)
```json
{
  "zhipu": {
    "api_key": "your-zhipu-key",
    "model": "glm-4",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://open.bigmodel.cn
2. ثبت‌نام کن
3. API Key بساز

### 🔑 Moonshot (رایگان محدود)
```json
{
  "moonshot": {
    "api_key": "your-moonshot-key",
    "model": "moonshot-v1-8k",
    "enabled": true
  }
}
```

**دریافت API Key:**
1. برو به https://platform.moonshot.cn
2. ثبت‌نام کن
3. API Key بساز

## 🔄 فعال‌سازی
1. API key را در فایل قرار بده
2. `enabled: true` کن
3. سرور را restart کن: `./start-node.sh`
4. تست کن: `/ask سوال شما`

## ✅ بررسی وضعیت
دستور `/aiconfig` برای دیدن وضعیت API ها
