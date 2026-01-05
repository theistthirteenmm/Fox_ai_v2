#!/usr/bin/env python3
"""
Add Custom Dataset to Fox AI
"""
import json
import sys

def add_to_fox_final():
    """Add new data to fox_final.py"""
    print("🦊 اضافه کردن دیتاست به Fox AI")
    print("-" * 40)
    
    # Get new data from user
    new_data = {}
    
    while True:
        question = input("سوال (یا 'exit' برای خروج): ").strip()
        if question.lower() == 'exit':
            break
            
        answer = input("پاسخ: ").strip()
        if answer:
            new_data[question] = answer
            print(f"✅ اضافه شد: {question} -> {answer[:30]}...")
    
    if not new_data:
        print("❌ هیچ داده‌ای اضافه نشد")
        return
    
    # Read current fox_final.py
    try:
        with open('fox_final.py', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Find knowledge_base section
        start_marker = 'knowledge_base = {'
        end_marker = '    }'
        
        start_idx = content.find(start_marker)
        if start_idx == -1:
            print("❌ knowledge_base پیدا نشد")
            return
            
        end_idx = content.find(end_marker, start_idx) + len(end_marker)
        
        # Extract current knowledge_base
        kb_section = content[start_idx:end_idx]
        
        # Add new data
        new_entries = []
        for q, a in new_data.items():
            new_entries.append(f'        "{q}": "{a}",')
        
        # Insert before the closing brace
        insert_pos = kb_section.rfind('    }')
        new_kb = kb_section[:insert_pos] + '\n'.join(new_entries) + '\n' + kb_section[insert_pos:]
        
        # Replace in content
        new_content = content[:start_idx] + new_kb + content[end_idx:]
        
        # Write back
        with open('fox_final.py', 'w', encoding='utf-8') as f:
            f.write(new_content)
            
        print(f"\n🎉 {len(new_data)} داده جدید اضافه شد!")
        print("🔄 لطفاً سرور را ری‌استارت کنید:")
        print("pkill -f start_web.py && python start_web.py &")
        
    except Exception as e:
        print(f"❌ خطا: {e}")

def create_json_dataset():
    """Create a JSON dataset file"""
    print("📝 ساخت فایل JSON دیتاست")
    print("-" * 40)
    
    filename = input("نام فایل (بدون .json): ").strip() + ".json"
    dataset = []
    
    while True:
        question = input("سوال (یا 'exit' برای خروج): ").strip()
        if question.lower() == 'exit':
            break
            
        answer = input("پاسخ: ").strip()
        if answer:
            dataset.append({"q": question, "a": answer})
            print(f"✅ اضافه شد: {question}")
    
    if dataset:
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(dataset, f, ensure_ascii=False, indent=2)
        print(f"💾 {len(dataset)} داده در {filename} ذخیره شد")
    else:
        print("❌ هیچ داده‌ای ذخیره نشد")

if __name__ == "__main__":
    print("🦊 Fox AI Dataset Manager")
    print("=" * 40)
    print("1. اضافه کردن مستقیم به کد")
    print("2. ساخت فایل JSON")
    print("3. نمایش راهنما")
    
    choice = input("\nانتخاب کنید (1-3): ").strip()
    
    if choice == "1":
        add_to_fox_final()
    elif choice == "2":
        create_json_dataset()
    elif choice == "3":
        print("\n📚 راهنما در فایل DATASET_GUIDE.md موجود است")
    else:
        print("❌ انتخاب نامعتبر")
