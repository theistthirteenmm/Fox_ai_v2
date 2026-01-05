# 🦊 Fox AI - راهنمای سریع مدیریت

## 🚀 دستورات اصلی

```bash
# مدیریت سیستم
./manage.sh start     # راه‌اندازی
./manage.sh stop      # توقف
./manage.sh restart   # ریستارت
./manage.sh status    # وضعیت

# عملیات خاص
./manage.sh reset     # پاک‌سازی کامل
./manage.sh logs      # نمایش لاگ‌ها
./manage.sh help      # راهنما
```

## 📱 دسترسی

- **وب ساده**: `python3 fox_ultra_simple.py` → http://localhost:4444
- **CLI**: `python3 fox.py cli`

## 🔧 اگه وب کار نکرد

```bash
# نسخه فوق‌ساده (بدون WebSocket)
python3 fox_ultra_simple.py

# CLI همیشه کار میکنه
python3 fox.py cli
```

## 💡 چرا CLI بهتره؟

- ✅ بدون WebSocket
- ✅ بدون dependency پیچیده
- ✅ مستقیم با backend کار میکنه
- ✅ سریع‌تر و پایدارتر

## 📁 فایل‌های مهم

- `fox.py` - راه‌انداز اصلی
- `fox_ultra_simple.py` - وب ساده
- `manage.sh` - اسکریپت مدیریت
- `cli/main.py` - CLI اصلی
