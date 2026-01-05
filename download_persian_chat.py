#!/usr/bin/env python3
import requests
import json
import pandas as pd

def download_persian_chat_dataset():
    """دانلود Persian Chat Dataset از Hugging Face"""
    try:
        print("🔄 دانلود Persian Chat Dataset...")
        
        # URL فایل Parquet از Hugging Face
        url = "https://huggingface.co/datasets/saied/Persian_Chat_Dataset/resolve/refs%2Fconvert%2Fparquet/default/train/0000.parquet"
        
        print(f"📡 دانلود از: {url}")
        
        # دانلود فایل parquet
        response = requests.get(url, timeout=60)
        response.raise_for_status()
        
        # ذخیره فایل parquet موقت
        with open('temp_dataset.parquet', 'wb') as f:
            f.write(response.content)
        
        # خواندن فایل parquet
        df = pd.read_parquet('temp_dataset.parquet')
        print(f"📊 تعداد مکالمات: {len(df)}")
        
        # تبدیل به فرمت Fox AI
        fox_data = []
        for _, row in df.iterrows():
            if 'messages' in row and len(row['messages']) >= 2:
                messages = row['messages']
                # استخراج سوال و جواب از messages
                user_msg = None
                assistant_msg = None
                
                for msg in messages:
                    if msg['role'] == 'user':
                        user_msg = msg['content']
                    elif msg['role'] == 'assistant':
                        assistant_msg = msg['content']
                        break
                
                if user_msg and assistant_msg:
                    fox_item = {
                        'q': user_msg.strip(),
                        'a': assistant_msg.strip(),
                        'category': 'persian_chat',
                        'source': 'Persian_Chat_Dataset'
                    }
                    fox_data.append(fox_item)
        
        # ذخیره فایل
        output_file = 'datasets/persian_chat_dataset.json'
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(fox_data, f, ensure_ascii=False, indent=2)
        
        # حذف فایل موقت
        import os
        os.remove('temp_dataset.parquet')
        
        print(f"✅ {len(fox_data)} مکالمه تبدیل شد")
        print(f"💾 ذخیره شد: {output_file}")
        
        return len(fox_data)
        
    except Exception as e:
        print(f"❌ خطا: {e}")
        return 0

if __name__ == "__main__":
    download_persian_chat_dataset()
