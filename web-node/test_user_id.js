// تست شناسایی کاربر
const message = "سلام من رادینم";

// تست جدید
let name = null;
if (message.includes('من') && message.includes('ام')) {
  const match = message.match(/من\s+(.+)/);
  if (match) {
    let extracted = match[1].trim();
    if (extracted.endsWith('ام')) {
      name = extracted.slice(0, -2); // حذف "ام" از آخر
    }
  }
}

console.log('Extracted name:', name);
