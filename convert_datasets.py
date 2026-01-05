#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import json
from pathlib import Path

def convert_persian_quad():
    """تبدیل PersianQuAD به فرمت Fox AI"""
    
    datasets_dir = Path("datasets")
    
    # خواندن فایل PersianQuAD
    train_file = datasets_dir / "PersianQuAD_train.json"
    test_file = datasets_dir / "PersianQuAD_test.json"
    
    converted_data = []
    
    # پردازش فایل train
    if train_file.exists():
        print("🔄 پردازش PersianQuAD_train.json...")
        with open(train_file, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        for article in data.get('data', []):
            title = article.get('title', '')
            
            for paragraph in article.get('paragraphs', []):
                context = paragraph.get('context', '')
                
                for qa in paragraph.get('qas', []):
                    question = qa.get('question', '')
                    answers = qa.get('answers', [])
                    
                    if question and answers:
                        answer_text = answers[0].get('text', '') if answers else ''
                        
                        if answer_text:
                            converted_data.append({
                                "q": question,
                                "a": answer_text,
                                "category": "knowledge",
                                "source": "PersianQuAD",
                                "context": context[:200] + "..." if len(context) > 200 else context,
                                "title": title
                            })
    
    # پردازش فایل test
    if test_file.exists():
        print("🔄 پردازش PersianQuAD_test.json...")
        with open(test_file, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # همان فرآیند برای test
        for article in data.get('data', []):
            title = article.get('title', '')
            
            for paragraph in article.get('paragraphs', []):
                context = paragraph.get('context', '')
                
                for qa in paragraph.get('qas', []):
                    question = qa.get('question', '')
                    answers = qa.get('answers', [])
                    
                    if question and answers:
                        answer_text = answers[0].get('text', '') if answers else ''
                        
                        if answer_text:
                            converted_data.append({
                                "q": question,
                                "a": answer_text,
                                "category": "knowledge",
                                "source": "PersianQuAD",
                                "context": context[:200] + "..." if len(context) > 200 else context,
                                "title": title
                            })
    
    # ذخیره فایل تبدیل شده
    output_file = datasets_dir / "persian_knowledge_qa.json"
    
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(converted_data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ تبدیل کامل شد!")
    print(f"📊 تعداد سوال و جواب: {len(converted_data):,}")
    print(f"💾 ذخیره شد در: {output_file}")
    
    return len(converted_data)

if __name__ == "__main__":
    count = convert_persian_quad()
    print(f"\n🎉 {count:,} سوال و جواب آماده استفاده Fox!")
