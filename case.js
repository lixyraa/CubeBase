const MENU_IMAGE_URL = 'https://cdn.nekohime.site/file/ehb64kj0.png';

async function handleCase(sock, m, { command, args, text, prefix, botName }) {
  const from = m.key.remoteJid;

  switch (command) {
    case 'menu': {
      const menuText = `╭─❍ *${botName.toUpperCase()}* ❍
│ WhatsApp bot base built with CJS
│ Powered by whiskeysockets/baileys
│
│ Author  : Li Xyraa
│ GitHub  : github.com/lixyraa
╰──────────────────────

╭─❍ *COMMAND LIST* ❍
│
│ *${prefix}menu* — Show this menu
│ *${prefix}ping* — Check bot response time
│
╰─❍ Prefix: "${prefix}"`;

      await sock.sendMessage(
        from,
        {
          image: { url: MENU_IMAGE_URL },
          caption: menuText
        },
        { quoted: m }
      );
      break;
    }

    case 'ping': {
      const start = Date.now();
      const sent = await sock.sendMessage(from, { text: 'Pinging...' }, { quoted: m });
      const latency = Date.now() - start;
      await sock.sendMessage(
        from,
        { text: `Pong! 🏓 ${latency}ms`, edit: sent.key },
        {}
      );
      break;
    }

    default:
      break;
  }
}

module.exports = { handleCase };
