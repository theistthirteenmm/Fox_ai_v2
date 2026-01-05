// تست شناسایی کاربر
const message = "سلام من رادینم";

console.log('Message:', message);
console.log('Contains من:', message.includes('من'));
console.log('Contains ام:', message.includes('ام'));

// تست جدید
let name = null;
if (message.includes('من') && message.includes('ام')) {
  console.log('Condition met');
  const match = message.match(/من\s+(.+)/);
  console.log('Match:', match);
  if (match) {
    let extracted = match[1].trim();
    console.log('Extracted:', extracted);
    
    // اگر با "ام" تموم شده، حذف کن
    if (extracted.endsWith('ام')) {
      name = extracted.slice(0, -2);
      console.log('Removed ام:', name);
    }
    // اگر با "م" تموم شده و قبلش حرف صدا نیست، احتمالاً اسم + ام هست
    else if (extracted.endsWith('م') && extracted.length > 2) {
      console.log('Ends with م');
      // چک کن آخرین حرف قبل از "م" حرف صدا هست یا نه
      const beforeM = extracted.charAt(extracted.length - 2);
      console.log('Before م:', beforeM);
      if ('اویی'.includes(beforeM)) {
        name = extracted.slice(0, -1); // حذف "م"
        console.log('Removed م:', name);
      }
    }
  }
}

console.log('Final result:', name);
