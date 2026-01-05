#!/bin/bash

# 🦊 Fox AI - Complete System Reset
# ریست کامل سیستم Fox AI

# رنگها
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${RED}🦊 Fox AI - Complete System Reset${NC}"
echo "=================================="
echo -e "${YELLOW}⚠️  این عملیات تمام اطلاعات Fox AI را پاک می‌کند!${NC}"
echo ""
echo "موارد پاک شده:"
echo "• تمام مکالمات و تعاملات"
echo "• اطلاعات کاربران و روابط"
echo "• حافظه و خاطرات Fox"
echo "• سن و رشد Fox"
echo "• تنظیمات و کانفیگ‌ها"
echo "• لاگ‌ها و فایل‌های موقت"
echo ""
echo -e "${RED}⚠️  هشدار: این عملیات غیرقابل بازگشت است!${NC}"
echo ""

# تأیید اول
read -p "آیا مطمئن هستید که می‌خواهید ادامه دهید؟ (yes/no): " confirm1
if [ "$confirm1" != "yes" ]; then
    echo -e "${GREEN}عملیات لغو شد.${NC}"
    exit 0
fi

echo ""
echo -e "${RED}🚨 هشدار نهایی: تمام اطلاعات Fox AI پاک خواهد شد!${NC}"
echo "Fox به حالت روز اول برمی‌گردد و همه چیز را فراموش می‌کند."
echo ""

# تأیید دوم
read -p "واقعاً می‌خواهید همه چیز را پاک کنید؟ (YES/no): " confirm2
if [ "$confirm2" != "YES" ]; then
    echo -e "${GREEN}عملیات لغو شد.${NC}"
    exit 0
fi

echo ""
echo -e "${YELLOW}برای تأیید نهایی، عبارت زیر را دقیقاً تایپ کنید:${NC}"
echo -e "${RED}DELETE ALL FOX DATA${NC}"
echo ""
read -p "تایپ کنید: " confirm3
if [ "$confirm3" != "DELETE ALL FOX DATA" ]; then
    echo -e "${GREEN}عملیات لغو شد.${NC}"
    exit 0
fi

echo ""
echo -e "${RED}آخرین فرصت! آیا از پشتیبان‌گیری اطمینان دارید؟${NC}"
read -p "آیا پشتیبان گرفته‌اید؟ (yes/no): " backup_confirm
if [ "$backup_confirm" != "yes" ]; then
    echo ""
    echo -e "${YELLOW}توصیه می‌شود ابتدا پشتیبان بگیرید:${NC}"
    echo "./backup-system.sh"
    echo ""
    read -p "آیا بدون پشتیبان ادامه می‌دهید؟ (RISKY/no): " risky_confirm
    if [ "$risky_confirm" != "RISKY" ]; then
        echo -e "${GREEN}عملیات لغو شد. ابتدا پشتیبان بگیرید.${NC}"
        exit 0
    fi
fi

echo ""
echo -e "${BLUE}🔄 شروع ریست کامل در:${NC}"
for i in 5 4 3 2 1; do
    echo -e "${RED}$i...${NC}"
    sleep 1
done
echo -e "${RED}🚨 شروع ریست!${NC}"
echo ""

# 1. توقف سرور
echo -e "${YELLOW}1. توقف سرور...${NC}"
pkill -f "node server.js" 2>/dev/null
sleep 2

# 2. پاک کردن دیتابیس
echo -e "${YELLOW}2. پاک کردن دیتابیس...${NC}"
if [ -f "data/database/personal_ai.db" ]; then
    rm -f data/database/personal_ai.db
    echo "   ✅ دیتابیس پاک شد"
else
    echo "   ℹ️  دیتابیس وجود نداشت"
fi

# 3. پاک کردن فایل‌های داده
echo -e "${YELLOW}3. پاک کردن فایل‌های داده...${NC}"
rm -f data/fox_age.json 2>/dev/null
rm -f data/api_configs.json 2>/dev/null
rm -f web-node/ai_config.json 2>/dev/null
echo "   ✅ فایل‌های داده پاک شدند"

# 4. پاک کردن لاگ‌ها
echo -e "${YELLOW}4. پاک کردن لاگ‌ها...${NC}"
rm -f logs/*.log 2>/dev/null
rm -f logs/*.pid 2>/dev/null
echo "   ✅ لاگ‌ها پاک شدند"

# 5. ریست کردن فایل‌های کانفیگ
echo -e "${YELLOW}5. ریست کردن کانفیگ‌ها...${NC}"

# ایجاد fox_age.json جدید
cat > data/fox_age.json << 'EOF'
{
  "birth_date": "2026-01-05T16:57:21.265Z",
  "age_days": 0,
  "experience_points": 0,
  "intelligence_level": 1.0,
  "personality": {
    "wisdom": 1.0,
    "empathy": 1.0,
    "knowledge": 1.0,
    "humor": 1.0
  },
  "milestones": [],
  "recent_interactions": 0
}
EOF

# ایجاد ai_config.json جدید
cat > web-node/ai_config.json << 'EOF'
{
  "openai": {
    "enabled": false,
    "api_key": "",
    "model": "gpt-3.5-turbo"
  },
  "anthropic": {
    "enabled": false,
    "api_key": "",
    "model": "claude-3-haiku-20240307"
  },
  "google": {
    "enabled": false,
    "api_key": "",
    "model": "gemini-pro"
  },
  "huggingface": {
    "enabled": false,
    "api_key": "",
    "model": "microsoft/DialoGPT-medium"
  }
}
EOF

# ایجاد api_configs.json جدید
cat > data/api_configs.json << 'EOF'
{
  "openai": {
    "enabled": false,
    "api_key": "",
    "model": "gpt-3.5-turbo"
  },
  "anthropic": {
    "enabled": false,
    "api_key": "",
    "model": "claude-3-haiku-20240307"
  },
  "google": {
    "enabled": false,
    "api_key": "",
    "model": "gemini-pro"
  }
}
EOF

echo "   ✅ کانفیگ‌ها ریست شدند"

# 6. پاک کردن فایل‌های موقت
echo -e "${YELLOW}6. پاک کردن فایل‌های موقت...${NC}"
rm -f *.log 2>/dev/null
rm -f nohup.out 2>/dev/null
rm -f .DS_Store 2>/dev/null
echo "   ✅ فایل‌های موقت پاک شدند"

# 7. ایجاد پوشه‌های ضروری
echo -e "${YELLOW}7. ایجاد پوشه‌های ضروری...${NC}"
mkdir -p data/database
mkdir -p logs
touch logs/.gitkeep
echo "   ✅ پوشه‌ها آماده شدند"

echo ""
echo -e "${GREEN}✅ ریست کامل انجام شد!${NC}"
echo ""
echo -e "${BLUE}🦊 Fox AI به حالت اولیه برگشت:${NC}"
echo "• سن: 0 روز (تازه متولد شده)"
echo "• تجربه: 0 امتیاز"
echo "• هوش: سطح 1"
echo "• حافظه: خالی"
echo "• کاربران: فقط حامد (مستر)"
echo ""
echo -e "${YELLOW}برای راه‌اندازی مجدد:${NC}"
echo "./start-node.sh"
echo ""
echo -e "${GREEN}🎉 Fox AI آماده شروع دوباره است!${NC}"
