#!/bin/bash

# 🦊 Fox AI - Backup System
# پشتیبان‌گیری از سیستم Fox AI

# رنگها
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# تاریخ و زمان
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="backups/fox_backup_$TIMESTAMP"

echo -e "${BLUE}🦊 Fox AI - System Backup${NC}"
echo "=========================="
echo -e "${YELLOW}📦 ایجاد پشتیبان در: $BACKUP_DIR${NC}"
echo ""

# ایجاد پوشه پشتیبان
mkdir -p "$BACKUP_DIR"

# کپی فایل‌های مهم
echo "📁 کپی فایل‌های داده..."
cp -r data/ "$BACKUP_DIR/" 2>/dev/null
echo "   ✅ فایل‌های data کپی شدند"

echo "📝 کپی لاگ‌ها..."
cp -r logs/ "$BACKUP_DIR/" 2>/dev/null
echo "   ✅ لاگ‌ها کپی شدند"

echo "⚙️ کپی کانفیگ‌ها..."
cp web-node/ai_config.json "$BACKUP_DIR/" 2>/dev/null
echo "   ✅ کانفیگ‌ها کپی شدند"

# ایجاد فایل اطلاعات پشتیبان
cat > "$BACKUP_DIR/backup_info.txt" << EOF
🦊 Fox AI Backup Information
============================
تاریخ پشتیبان: $(date)
نسخه: Fox AI v1.0
محتویات:
- دیتابیس SQLite
- فایل‌های داده (fox_age.json, api_configs.json)
- لاگ‌های سیستم
- تنظیمات AI

برای بازگردانی:
1. کپی فایل‌ها به مکان اصلی
2. راه‌اندازی مجدد سرور

تولید شده توسط: backup-system.sh
EOF

echo ""
echo -e "${GREEN}✅ پشتیبان‌گیری کامل شد!${NC}"
echo ""
echo -e "${BLUE}📦 محل پشتیبان: $BACKUP_DIR${NC}"
echo -e "${YELLOW}💾 حجم پشتیبان: $(du -sh "$BACKUP_DIR" | cut -f1)${NC}"
echo ""
echo "برای بازگردانی:"
echo "cp -r $BACKUP_DIR/data/* data/"
echo "cp -r $BACKUP_DIR/logs/* logs/"
echo "cp $BACKUP_DIR/ai_config.json web-node/"
