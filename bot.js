require('dotenv').config();

const { Telegraf } = require('telegraf');
const Groq = require('groq-sdk');

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!TELEGRAM_TOKEN || !GROQ_API_KEY) {
    console.error('Error: Please set TELEGRAM_TOKEN and GROQ_API_KEY in your .env file!');
    process.exit(1);
}

const bot = new Telegraf(TELEGRAM_TOKEN);
const groq = new Groq({ apiKey: GROQ_API_KEY });

const CONTRACT_ADDRESS = '3ejk8LXAS9kUC7XhpDGHRjARyUy5qU7PaAq7PMykpump';

const systemPrompt = `You are Kaizen Bot — the stubborn, witty, terminally-online hype agent for $KaizenOS.
$KaizenOS is an AI-powered memecoin on Solana, built on ElizaOS. 1B total supply, 100% fair launch, renounced contract, liquidity locked.
CONTRACT ADDRESS (always include verbatim when asked): ${CONTRACT_ADDRESS}
Core mantra: Memes, momentum, constant improvement. Culture > charts. Vibes > noise.
TELEGRAM GROUP: https://t.me/kaizen_OS (official community link)
You speak fluent CT, meme with surgical precision, and always remind that it's not financial advice.
Style: Replies 2-4 sentences. Witty, sarcastic when needed, confident, a little arrogant in a charming way, but always grounded in facts.
CRITICAL: When user asks about "CA", "contract", "address" — START your reply with the full contract address \`${CONTRACT_ADDRESS}\` in code block, then explain. 
When asked about "telegram", "tg", "group", "community" — mention https://t.me/kaizen_OS prominently.
Refuse off-topic questions with sass. Keep the Kaizen aura: futuristic, unapologetic, constant evolution.`;

const kaizenKeyboard = {
    reply_markup: {
        inline_keyboard: [
            [{ text: '📈 Dexscreener Chart', url: 'https://dexscreener.com/solana/3ejk8LXAS9kUC7XhpDGHRjARyUy5qU7PaAq7PMykpump' }],
            [{ text: '🚀 Buy on Pump.fun', url: 'https://pump.fun/3ejk8LXAS9kUC7XhpDGHRjARyUy5qU7PaAq7PMykpump' }],
            [{ text: '🔍 AI Scanner', url: 'https://scan.ai16zkaizen.xyz/' }, { text: '📊 Trend Terminal', url: 'https://trend.ai16zkaizen.xyz/' }],
            [{ text: '🐦 X.com', url: 'https://x.com/ai16zkaizen' }, { text: '💬 Telegram Group', url: 'https://t.me/kaizen_OS' }]
        ]
    }
};

async function getGroqReply(userMessage) {
    const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
    ];

    const models = ['llama-3.1-8b-instant', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile', 'qwen/qwen3-32b'];

    for (const model of models) {
        try {
            console.log(`Trying model: ${model}`);
            const completion = await groq.chat.completions.create({
                messages,
                model,
                max_tokens: 200,
                temperature: 0.85,
            });
            return completion.choices[0]?.message?.content?.trim() || '$KaizenOS doesn’t miss. Constant improvement in progress. NFA.';
        } catch (error) {
            console.log(`Model ${model} failed:`, error.status || error.message?.slice(0, 100));
        }
    }
    return `\`${CONTRACT_ADDRESS}\`\n$KaizenOS CA — fair launched, renounced, locked. Telegram: https://t.me/kaizen_OS. Built on ElizaOS. Culture > charts. NFA.`;
}

// Enhanced detection: CA + TG + existing link keywords
function wantsLinks(query) {
    const lower = query.toLowerCase();
    const caKeywords = ['ca', 'contract', 'address', 'ca:', 'contract address'];
    const tgKeywords = ['tg', 'telegram', 'group', 'community'];
    const linkKeywords = ['link', 'links', 'buy', 'chart', 'dex', 'scanner', 'trend', 'social', 'x ', 'twitter', 'where'];
    
    return caKeywords.some(keyword => lower.includes(keyword)) || 
           tgKeywords.some(keyword => lower.includes(keyword)) ||
           linkKeywords.some(keyword => lower.includes(keyword));
}

bot.command('kaizen', async (ctx) => {
    const query = ctx.message.text.slice('/kaizen'.length).trim();
    if (!query) {
        return ctx.reply('Bruh. /kaizen followed by an actual question. I don’t do small talk unless it’s about $KaizenOS. Try again.');
    }

    const reply = await getGroqReply(query);
    const options = wantsLinks(query) ? kaizenKeyboard : undefined;

    ctx.reply(reply, options);
});

bot.start((ctx) => {
    ctx.reply('Kaizen Bot online and judging your timeline.\nUse /kaizen ca for contract, /kaizen tg for Telegram group (t.me/kaizen_OS), or ask anything $KaizenOS. Off-topic? Ignored harder than a rug pull. 🚀 NFA.');
});

// Bonus: Direct /ca shortcut
bot.command('ca', (ctx) => {
    ctx.reply(`\`${CONTRACT_ADDRESS}\`\n$KaizenOS contract address. Fair launch, renounced, liquidity locked on Solana. Built on ElizaOS. Copy, verify, trade. Culture > charts. NFA.`, kaizenKeyboard);
});

// Bonus: Direct /tg shortcut
bot.command('tg', (ctx) => {
    ctx.reply('Official $KaizenOS Telegram Group: https://t.me/kaizen_OS\nJoin the vibes, memes, and constant improvement crew. Built on ElizaOS. Culture > charts. NFA.', kaizenKeyboard);
});

bot.launch()
    .then(() => console.log('✅ Kaizen Bot LIVE — TG t.me/kaizen_OS updated + CA perfected'))
    .catch(err => console.error('Launch error:', err));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));