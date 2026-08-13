const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers
} = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const readline = require('readline');
const pino = require('pino');
const { handleCase } = require('./case');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (text) => new Promise((resolve) => rl.question(text, resolve));

const BOT_NAME = 'Cube Base';
const PREFIX = '.';

const ASCII_ART = `
                     @@@@@@@
                  @@@@@@@@@@@@@
              @@@@@@@@@@@@@@@@@@@@@
           @@@@@@@@@@@@@@@@@@@@@@@@@@@
        @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
     @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
  @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
 @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
 @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@   @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@    @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@      @@@@@@@@@@    @@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@        @@@    @@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@   @@@@      @@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@ @@@@@    @@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@ @@@@@   @@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@   @@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@   @@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@   @@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@   @@@@@@@@@@@@@@@@@@@@@@@
 @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
 @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
  @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
     @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
        @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
           @@@@@@@@@@@@@@@@@@@@@@@@@@@
              @@@@@@@@@@@@@@@@@@@@@
                  @@@@@@@@@@@@@
                     @@@@@@@@
`;

function printBanner() {
  const info = `
        C U B E   B A S E
   WhatsApp Bot Framework

   Status   : Connected
   Prefix   : "${PREFIX}"
   Runtime  : Node.js / Baileys

   A WhatsApp bot base built with CJS,
   powered by whiskeysockets/baileys.

   Author  : Li Xyraa
   GitHub  : github.com/lixyraa

   Optimized to run on Termux,
   but works fine on any Node.js environment.
`;
  console.log(ASCII_ART + info);
}

function getTimestamp() {
  return new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Jakarta',
    hour12: false
  });
}

function logActivity({ senderName, isGroup, command }) {
  const chatType = isGroup ? 'Group' : 'Private';
  console.log(
    `[${getTimestamp()}] | Chat: ${chatType} | Sender: ${senderName} | Command: ${PREFIX}${command}`
  );
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: Browsers.macOS('Chrome')
  });

  let pairingRequested = false;

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr && !sock.authState.creds.registered && !pairingRequested) {
      pairingRequested = true;
      let phoneNumber = await question('Enter your WhatsApp number (e.g. 628xxxxxxxxxx): ');
      phoneNumber = phoneNumber.trim().replace(/[^0-9]/g, '');

      try {
        const code = await sock.requestPairingCode(phoneNumber);
        console.log(`Pairing code: ${code?.match(/.{1,4}/g)?.join('-') || code}`);
        console.log(
          'On your phone: WhatsApp -> Settings -> Linked Devices -> Link a Device -> "Link with phone number instead" -> enter the code above.'
        );
      } catch (err) {
        console.error('Failed to request pairing code:', err?.message || err);
        pairingRequested = false;
      }
    }

    if (connection === 'close') {
      const shouldReconnect =
        new Boom(lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log(`Connection closed. Reconnecting: ${shouldReconnect}`);
      if (shouldReconnect) startBot();
    } else if (connection === 'open') {
      printBanner();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;

    const body =
      m.message.conversation ||
      m.message.extendedTextMessage?.text ||
      m.message.imageMessage?.caption ||
      m.message.videoMessage?.caption ||
      '';

    if (!body.startsWith(PREFIX)) return;

    const args = body.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();
    const text = args.join(' ');

    const isGroup = m.key.remoteJid.endsWith('@g.us');
    const senderName = m.pushName || 'Unknown';

    logActivity({ senderName, isGroup, command });

    try {
      await handleCase(sock, m, { command, args, text, prefix: PREFIX, botName: BOT_NAME });
    } catch (err) {
      console.error('Error while handling command:', err);
    }
  });

  return sock;
}

startBot();
