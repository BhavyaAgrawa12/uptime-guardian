import { Telegraf, Markup } from 'telegraf';
import { DatabaseSync } from 'node:sqlite';

const { BOT_TOKEN, ADMIN_CHAT_ID } = process.env;
if (!BOT_TOKEN || !/^\d+$/.test(ADMIN_CHAT_ID ?? '')) throw new Error('Configure BOT_TOKEN and ADMIN_CHAT_ID');
const bot = new Telegraf(BOT_TOKEN);
const db = new DatabaseSync('guardian.sqlite');
db.exec(`
  CREATE TABLE IF NOT EXISTS sites (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, url TEXT, enabled INTEGER DEFAULT 1, status TEXT, previous TEXT, checked TEXT);
  CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY, site INTEGER, status TEXT, time TEXT);
`);
const list = db.prepare('SELECT * FROM sites ORDER BY id');
const keyboard = Markup.inlineKeyboard([
  [Markup.button.callback('Status', 'status'), Markup.button.callback('Check now', 'check')],
  [Markup.button.callback('Add website', 'add')]
]);
const label = site => `${site.id}. ${site.name} | ${site.enabled ? site.status ?? 'Pending' : 'Paused'}`;
const instructions = '/add Name | URL\n/status\n/websites\n/check\n/pause ID\n/resume ID\n/remove ID\n/logs';
bot.use(async (ctx, next) => {
  if (ctx.chat?.type === 'private' && String(ctx.chat.id) === ADMIN_CHAT_ID) await next();
});
bot.start(ctx => ctx.reply('Uptime Guardian', keyboard));
bot.help(ctx => ctx.reply(instructions));
const status = ctx => ctx.reply(list.all().map(label).join('\n').slice(0, 3900) || 'No websites yet.', keyboard);
bot.command(['status', 'websites'], status);
bot.action('status', async ctx => { await ctx.answerCbQuery(); await status(ctx); });
bot.action('add', async ctx => { await ctx.answerCbQuery(); await ctx.reply('/add Name | https://example.com'); });
bot.command('add', ctx => {
  const [name, address] = ctx.payload.split('|').map(value => value.trim());
  let url;
  try { url = new URL(address); } catch { return ctx.reply('Use /add Name | https://example.com'); }
  if (!name || name.length > 100 || !['https:', 'http:'].includes(url.protocol) || url.username || url.password)
    return ctx.reply('Use a short name and an HTTP or HTTPS URL without credentials.');
  const result = db.prepare('INSERT INTO sites (name,url) VALUES (?,?)').run(name, url.href);
  return ctx.reply(`Added website #${result.lastInsertRowid}`);
});
function change(ctx, action, id) {
  if (!/^\d+$/.test(id)) return ctx.reply(`Use /${action} ID`);
  const result = action === 'remove'
    ? db.prepare('DELETE FROM sites WHERE id=?').run(id)
    : db.prepare('UPDATE sites SET enabled=? WHERE id=?').run(Number(action === 'resume'), id);
  return ctx.reply(result.changes ? `Updated website #${id}` : 'Website not found.');
}
for (const action of ['pause', 'resume', 'remove']) {
  bot.command(action, ctx => change(ctx, action, ctx.payload.trim()));
}
bot.action(/^(pause|resume|remove):(\d+)$/, async ctx => {
  await ctx.answerCbQuery();
  await change(ctx, ctx.match[1], ctx.match[2]);
});
bot.command('manage', async ctx => {
  const rows = list.all().slice(0, 20).map(site => [
    Markup.button.callback(`${site.enabled ? 'Pause' : 'Resume'} #${site.id}`, `${site.enabled ? 'pause' : 'resume'}:${site.id}`),
    Markup.button.callback(`Remove #${site.id}`, `remove:${site.id}`)
  ]);
  await ctx.reply('Manage websites', Markup.inlineKeyboard(rows));
});
bot.command('logs', ctx => ctx.reply(db.prepare('SELECT * FROM history ORDER BY id DESC LIMIT 15').all()
  .map(row => `${row.time} #${row.site} ${row.status}`).join('\n') || 'No checks yet.'));

async function checkAll() {
  for (const site of list.all().filter(site => site.enabled)) {
    let result = 'DOWN';
    try {
      const response = await fetch(site.url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
      if (response.status >= 200 && response.status < 400) result = 'UP';
      await response.body?.cancel();
    } catch { /* Unreachable or timed out. */ }
    const current = db.prepare('SELECT status FROM sites WHERE id=? AND enabled=1').get(site.id);
    if (!current) continue;
    if (current.status && current.status !== result) {
      await bot.telegram.sendMessage(ADMIN_CHAT_ID, `${result} | ${site.name}`).catch(() => console.error('Telegram alert delivery failed'));
    }
    const time = new Date().toISOString();
    db.prepare('UPDATE sites SET previous=status,status=?,checked=? WHERE id=?').run(result, time, site.id);
    db.prepare('INSERT INTO history (site,status,time) VALUES (?,?,?)').run(site.id, result, time);
  }
  db.exec('DELETE FROM history WHERE id NOT IN (SELECT id FROM history ORDER BY id DESC LIMIT 10000)');
}
let checking;
function check() {
  checking ??= checkAll().finally(() => { checking = undefined; });
  return checking;
}
bot.command('check', async ctx => { await check(); await status(ctx); });
bot.action('check', async ctx => { await ctx.answerCbQuery(); await check(); await status(ctx); });
bot.catch(() => console.error('Telegram command failed'));
const scheduledCheck = () => check().catch(() => console.error('Scheduled check failed'));
const interval = Number(process.env.CHECK_INTERVAL_MINUTES ?? 10);
if (!Number.isInteger(interval) || interval < 1 || interval > 1440) throw new Error('Invalid check interval');
bot.launch({}, () => {
  scheduledCheck();
  setInterval(scheduledCheck, interval * 60000).unref();
}).catch(() => { console.error('Telegram polling failed'); process.exit(1); });
