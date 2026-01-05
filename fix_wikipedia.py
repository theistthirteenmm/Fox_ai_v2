#!/usr/bin/env python3
import json
import re

def clean_html(text):
    """پاک‌سازی HTML و کاراکترهای اضافی"""
    if not text:
        return ""
    
    # حذف تگ‌های HTML
    text = re.sub(r'<[^>]+>', '', text)
    # حذف کاراکترهای HTML encoded
    text = text.replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"').replace('&amp;', '&')
    # حذف کاراکترهای اضافی
    text = re.sub(r'\s+', ' ', text)
    text = text.strip()
    
    return text

def fix_wikipedia_dataset():
    """اصلاح فایل ویکی‌پدیا"""
    try:
        # خواندن فایل اصلی
        with open('datasets/wikipedia_large.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        print(f"📊 تعداد مقالات: {len(data)}")
        
        # پاک‌سازی داده‌ها
        cleaned_data = []
        for item in data:
            if len(item.get('a', '')) > 50:  # فقط مقالات با محتوای کافی
                cleaned_item = {
                    'q': item['q'],
                    'a': clean_html(item['a'])[:500],  # محدود به 500 کاراکتر
                    'category': 'wikipedia',
                    'source': 'ویکیپدیا فارسی'
                }
                if len(cleaned_item['a']) > 50:
                    cleaned_data.append(cleaned_item)
        
        # ذخیره فایل پاک شده
        with open('datasets/wikipedia_clean.json', 'w', encoding='utf-8') as f:
            json.dump(cleaned_data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ {len(cleaned_data)} مقاله پاک‌سازی شد")
        print(f"💾 ذخیره شد: datasets/wikipedia_clean.json")
        
        return len(cleaned_data)
        
    except Exception as e:
        print(f"❌ خطا: {e}")
        return 0

if __name__ == "__main__":
    fix_wikipedia_dataset()
