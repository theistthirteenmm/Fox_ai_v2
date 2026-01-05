// تابع بهبود یافته برای نمایش تاریخچه مکالمات با پیجینیشن
async function showConversationHistory(userId, command) {
  try {
    // پارس کردن شماره صفحه از پیام
    const pageMatch = command.match(/\/history\s+(\d+)/);
    const page = pageMatch ? parseInt(pageMatch[1]) : 1;
    
    const offset = (page - 1) * 20;
    const conversations = await database.getRecentConversations(userId, 20, offset);
    const totalCount = await database.getConversationCount(userId);
    const totalPages = Math.ceil(totalCount / 20);
    
    if (conversations.length === 0) {
      return `📜 **تاریخچه مکالمات:**\n\nهنوز مکالمه‌ای ذخیره نشده!`;
    }
    
    const historyText = conversations.map((conv, i) => 
      `${offset + i + 1}. [${new Date(conv.timestamp).toLocaleString('fa-IR')}]\n` +
      `   👤 شما: ${conv.user_message.substring(0, 50)}...\n` +
      `   🦊 Fox: ${conv.bot_response.substring(0, 50)}...`
    ).join('\n\n');
    
    const pagination = totalPages > 1 ? 
      `\n\n📄 **صفحه ${page} از ${totalPages}** (${totalCount} مکالمه)\n` +
      (page < totalPages ? `💡 صفحه بعد: /history ${page + 1}\n` : '') +
      (page > 1 ? `💡 صفحه قبل: /history ${page - 1}` : '') : '';
    
    return `📜 **آخرین مکالمات:**\n\n${historyText}${pagination}`;
  } catch (error) {
    return `❌ خطا در دریافت تاریخچه: ${error.message}`;
  }
}

module.exports = { showConversationHistory };
