# 🦊 Fox AI - دستیار هوش مصنوعی شخصی

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://python.org)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

دستیار هوش مصنوعی شخصی فارسی‌زبان با قابلیت‌های پیشرفته یادگیری، رشد، و تطبیق با کاربر

## ✨ ویژگی‌های کلیدی

- 🧠 **یادگیری هوشمند** - از مکالمات و دیتاست‌ها یاد می‌گیرد
- 📈 **رشد زمانی** - هر روز = 1 ماه تکامل و بلوغ
- 👥 **مدیریت روابط** - تشخیص کاربر اصلی و روابط خانوادگی
- 💾 **حافظه دائمی** - SQLite دیتابیس برای ذخیره همه چیز
- 🎭 **شخصیت تطبیقی** - با سبک هر کاربر هماهنگ می‌شود
- 🌐 **رابط وب پیشرفته** - با autocomplete و WebSocket

## 🚀 راه‌اندازی سریع

### پیش‌نیازها
- Python 3.8+
- Node.js 16+
- Ollama (برای مدل AI)

### نصب و راه‌اندازی

```bash
# کلون پروژه
git clone https://github.com/yourusername/Fox_Ai.git
cd Fox_Ai

# راه‌اندازی محیط Python
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# راه‌اندازی Node.js
cd web-node
npm install
cd ..

# راه‌اندازی Ollama
ollama pull qwen2:7b

# شروع سیستم
./start-node.sh
```

## 🎯 استفاده

### رابط وب (پیشنهادی)
```bash
./start-node.sh
# دسترسی: http://localhost:4444
```

### CLI
```bash
python3 fox.py cli
```

### مدیریت سیستم
```bash
./manage.sh start     # راه‌اندازی
./manage.sh stop      # توقف
./manage.sh status    # وضعیت
```

## 🧠 معماری سیستم

### هسته اصلی
- **Node.js Server** - سرور وب اصلی
- **SQLite Database** - ذخیره‌سازی دائمی
- **Ollama Integration** - مدل qwen2:7b

### 5 سیستم هوشمند
1. **PersonalProfile** - تحلیل شخصیت کاربر
2. **FoxAge** - رشد و تکامل Fox با زمان
3. **RelationshipManager** - مدیریت روابط چندکاربره
4. **DatasetLearning** - یادگیری از دیتاست‌ها
5. **DatabaseManager** - مدیریت دیتابیس SQLite

## 📊 دستورات موجود

### اطلاعات سیستم
- `/help` - راهنمای کامل
- `/status` - وضعیت سیستم
- `/dbstats` - آمار دیتابیس
- `/datasets` - آمار دیتاست‌ها

### مدیریت شخصی
- `/profile` - پروفایل شخصی
- `/age` - وضعیت سنی Fox
- `/relationships` - گزارش روابط
- `/memory` - حافظه ذخیره شده

### یادگیری
- `/teach <سوال> <پاسخ>` - آموزش مستقیم
- `/reload` - بارگذاری مجدد دیتاست‌ها
- `/search <موضوع>` - جستجو در دیتاست

## 📁 ساختار پروژه

```
Fox_Ai/
├── 🦊 fox.py                 # راه‌انداز اصلی
├── 📂 web-node/              # سرور Node.js
│   ├── server.js             # سرور اصلی
│   ├── PersonalProfile.js    # سیستم پروفایل
│   ├── FoxAge.js            # سیستم رشد
│   ├── RelationshipManager.js # مدیریت روابط
│   ├── DatasetLearning.js   # یادگیری دیتاست
│   ├── DatabaseManager.js   # مدیریت دیتابیس
│   └── public/index.html    # رابط وب
├── 📂 datasets/             # دیتاست‌های یادگیری
├── 📂 data/                 # داده‌ها و دیتابیس
├── 📂 cli/                  # رابط خط فرمان
├── 📂 backend/              # هسته Python
└── 📂 docs/                 # مستندات
```

## 🎮 ویژگی‌های خاص

### رشد زمانی
- هر روز = 1 ماه رشد Fox
- افزایش هوش و تجربه
- تکامل شخصیت

### مدیریت روابط
- تشخیص کاربر اصلی
- شناسایی دوستان و خانواده
- سطح اعتماد متفاوت

### یادگیری چندلایه
1. دیتاست‌های آماده
2. مکالمات کاربر
3. مدل Ollama

## 🔧 مدیریت سیستم

### راه‌اندازی
```bash
./start-node.sh          # راه‌اندازی سرور
./manage.sh start        # مدیریت کامل
```

### پشتیبان‌گیری و ریست
```bash
./backup-system.sh       # پشتیبان‌گیری کامل
./reset-system.sh        # ریست کامل سیستم (⚠️ خطرناک!)
```

### مدیریت
```bash
./manage.sh status       # وضعیت سیستم
./manage.sh stop         # توقف سرور
./manage.sh restart      # راه‌اندازی مجدد
```

### اضافه کردن دیتاست
```bash
# فایل JSON جدید در datasets/
# سپس اجرای:
curl -X POST http://localhost:4444/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"/reload"}'
```

## 📈 آمار پروژه

- 🧠 5 سیستم هوشمند
- 📚 4+ دیتاست یادگیری
- 💾 SQLite دیتابیس
- 🌐 رابط وب کامل
- ⚡ 25+ دستور

## 🤝 مشارکت

1. Fork کنید
2. Branch جدید بسازید
3. تغییرات را commit کنید
4. Pull Request بسازید

## 📄 لایسنس

این پروژه تحت لایسنس MIT منتشر شده است.

---

**Fox AI** - دستیار هوشمند که با شما رشد می‌کند! 🦊💙
