export interface MatchDetails {
  venueName: string
  venueAddress: string
  date: string
  timeSlot: string
  organizerName: string
  organizerPhone: string
  playerName: string
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', weekday: 'long',
  })
}

function buildMessage(details: MatchDetails): string {
  return [
    `⚽ *${details.playerName}, тебя приглашают на матч!*`,
    ``,
    `🏟️ *${details.venueName}*`,
    `📍 ${details.venueAddress}`,
    `📅 ${formatDate(details.date)}`,
    `🕐 ${details.timeSlot}`,
    ``,
    `Организатор: ${details.organizerName} (${details.organizerPhone})`,
    ``,
    `_Сообщение отправлено через DushanbeSports_`,
  ].join('\n')
}

// Send a Telegram message to a @username or chat_id.
// NOTE: The recipient must have previously started a conversation with the bot.
async function sendTelegramMessage(contact: string, text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) {
    console.warn('[TELEGRAM] TELEGRAM_BOT_TOKEN not set — skipping notification')
    return false
  }

  // Determine chat_id: accept @username, numeric id, or plain username (add @ prefix)
  let chatId = contact.trim()
  if (!chatId.startsWith('@') && isNaN(Number(chatId))) {
    chatId = '@' + chatId
  }

  // Skip if looks like a phone number
  if (chatId.replace(/[+\d]/g, '').length === 0) {
    console.log(`[TELEGRAM] Skipping phone number ${contact} — use SMS gateway for phones`)
    return false
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
    })
    const data = await res.json() as { ok: boolean; description?: string }
    if (!data.ok) {
      console.error(`[TELEGRAM] Failed to send to ${chatId}:`, data.description)
      return false
    }
    console.log(`[TELEGRAM] ✅ Sent to ${chatId}`)
    return true
  } catch (err) {
    console.error(`[TELEGRAM] Error sending to ${chatId}:`, err)
    return false
  }
}

export async function sendMatchAlert(contact: string, details: MatchDetails): Promise<boolean> {
  const message = buildMessage(details)
  return sendTelegramMessage(contact, message)
}

export async function sendBulkMatchAlerts(
  players: { name: string; contact: string }[],
  details: Omit<MatchDetails, 'playerName'>
): Promise<{ success: number; failed: number }> {
  const results = { success: 0, failed: 0 }
  for (const player of players) {
    const ok = await sendMatchAlert(player.contact, { ...details, playerName: player.name })
    ok ? results.success++ : results.failed++
  }
  return results
}
