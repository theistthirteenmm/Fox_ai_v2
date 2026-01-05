#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
import time
import random
from pathlib import Path

class WikipediaAPIDownloader:
    def __init__(self):
        self.base_url = "https://fa.wikipedia.org/api/rest_v1"
        self.api_url = "https://fa.wikipedia.org/w/api.php"
        self.datasets_dir = Path("datasets")
        self.datasets_dir.mkdir(exist_ok=True)
        
    def get_random_articles(self, count=200):
        """دریافت مقالات تصادفی"""
        print(f"🔄 دریافت {count} مقاله تصادفی از ویکی‌پدیا فارسی...")
        
        articles = []
        
        for i in range(0, count, 10):  # 10 تا 10 تا
            try:
                params = {
                    'action': 'query',
                    'format': 'json',
                    'list': 'random',
                    'rnnamespace': 0,  # فقط مقالات اصلی
                    'rnlimit': 10
                }
                
                response = requests.get(self.api_url, params=params)
                response.raise_for_status()
                data = response.json()
                
                if 'query' in data and 'random' in data['query']:
                    for page in data['query']['random']:
                        title = page['title']
                        page_id = page['id']
                        
                        # دریافت محتوای مقاله
                        content = self.get_article_content(title)
                        if content:
                            articles.append({
                                "q": f"درباره {title} بگو",
                                "a": content,
                                "category": "wikipedia",
                                "source": "ویکی‌پدیا فارسی",
                                "title": title,
                                "page_id": page_id
                            })
                
                print(f"📄 دریافت شده: {len(articles)} مقاله")
                time.sleep(0.5)  # احترام به rate limit
                
            except Exception as e:
                print(f"❌ خطا در دریافت مقالات: {e}")
                continue
        
        return articles
    
    def get_article_content(self, title):
        """دریافت محتوای یک مقاله"""
        try:
            # دریافت خلاصه مقاله
            params = {
                'action': 'query',
                'format': 'json',
                'titles': title,
                'prop': 'extracts',
                'exintro': True,
                'explaintext': True,
                'exsectionformat': 'plain'
            }
            
            response = requests.get(self.api_url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if 'query' in data and 'pages' in data['query']:
                pages = data['query']['pages']
                for page_id, page_data in pages.items():
                    if 'extract' in page_data:
                        extract = page_data['extract'].strip()
                        
                        # فیلتر کردن محتوا
                        if len(extract) > 100 and self.is_useful_content(extract):
                            # محدود کردن طول
                            if len(extract) > 400:
                                extract = extract[:400] + "..."
                            return extract
            
            return None
            
        except Exception as e:
            print(f"❌ خطا در دریافت محتوای {title}: {e}")
            return None
    
    def is_useful_content(self, content):
        """بررسی مفید بودن محتوا"""
        # حذف مقالات خیلی کوتاه
        if len(content) < 100:
            return False
        
        # حذف صفحات ابهام‌زدایی
        if "ممکن است به یکی از موارد زیر اشاره داشته باشد" in content:
            return False
            
        # حذف فهرست‌ها
        if content.startswith("فهرست") or "فهرست زیر" in content:
            return False
            
        return True
    
    def get_popular_articles(self, count=100):
        """دریافت مقالات محبوب"""
        print(f"🔄 دریافت {count} مقاله محبوب...")
        
        # لیست موضوعات مهم فارسی
        important_topics = [
            "ایران", "تهران", "اصفهان", "شیراز", "مشهد", "تبریز",
            "فردوسی", "حافظ", "سعدی", "مولانا", "عمر خیام",
            "کوروش", "داریوش", "شاه عباس", "رضا شاه",
            "نوروز", "یلدا", "چهارشنبه سوری", "سیزده بدر",
            "کباب", "پلو", "قورمه سبزی", "فسنجان",
            "فوتبال", "والیبال", "کشتی", "تکواندو",
            "خلیج فارس", "دریای خزر", "البرز", "زاگرس"
        ]
        
        articles = []
        
        for topic in important_topics[:count]:
            content = self.get_article_content(topic)
            if content:
                articles.append({
                    "q": f"درباره {topic} بگو",
                    "a": content,
                    "category": "wikipedia",
                    "source": "ویکی‌پدیا فارسی",
                    "title": topic,
                    "importance": "high"
                })
                print(f"✅ {topic}")
            else:
                print(f"❌ {topic}")
            
            time.sleep(0.3)
        
        return articles
    
    def save_dataset(self, articles):
        """ذخیره دیتاست"""
        if not articles:
            print("❌ هیچ مقاله‌ای برای ذخیره وجود ندارد")
            return 0
            
        output_file = self.datasets_dir / "wikipedia_farsi.json"
        
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(articles, f, ensure_ascii=False, indent=2)
        
        print(f"💾 ذخیره شد: {output_file}")
        print(f"📊 تعداد مقالات: {len(articles)}")
        
        return len(articles)
    
    def run(self):
        """اجرای کامل"""
        print("🚀 شروع دانلود از ویکی‌پدیا فارسی...")
        
        all_articles = []
        
        # دریافت مقالات مهم
        important_articles = self.get_popular_articles(30)
        all_articles.extend(important_articles)
        
        # دریافت مقالات تصادفی
        random_articles = self.get_random_articles(50)
        all_articles.extend(random_articles)
        
        # ذخیره
        count = self.save_dataset(all_articles)
        
        print(f"\n🎉 کامل شد! {count} مقاله از ویکی‌پدیا فارسی اضافه شد!")
        return count

if __name__ == "__main__":
    downloader = WikipediaAPIDownloader()
    downloader.run()
