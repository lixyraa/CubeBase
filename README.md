<div align="center">

<img src="https://cdn.nekohime.site/file/ehb64kj0.png" width="200" alt="Cube Base Logo" />

# Cube Base

**A WhatsApp bot base built with CJS, powered by [whiskeysockets/baileys](https://www.npmjs.com/package/@whiskeysockets/baileys)**

</div>

---

## About

Cube Base is a lightweight starting point for building WhatsApp bots. It uses pairing code authentication instead of QR scanning, a simple prefix-based command system, and a clean project structure that's easy to extend.

- Authentication via pairing code (no QR scanning required)
- Command prefix: `.`
- Commands are always lowercased before matching
- Built-in activity logger (sender, chat type, command, timestamp)
- Menu command sends an image with the command list as caption
- Optimized to run on Termux, but works fine on any Node.js environment

---

## Requirements

- [Node.js](https://nodejs.org) v18 or higher
- npm (comes with Node.js)
- A WhatsApp account and a phone to complete pairing
- Git (or you can download the repo as a ZIP instead)

On Termux, install the requirements first:

```bash
pkg update && pkg upgrade -y
pkg install nodejs git -y
```

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/lixyraa/CubeBase.git
cd CubeBase
```

If you don't have Git available, download the repository as a ZIP from GitHub, extract it, then `cd` into the extracted folder.

### 2. Install dependencies

```bash
npm install
```

### 3. Run the bot

```bash
npm start
```

### 4. Pair your WhatsApp account

When the bot starts for the first time, it will ask for your WhatsApp number:

```
Enter your WhatsApp number (e.g. 628xxxxxxxxxx):
```

Enter your number using the international format, digits only — no `+`, spaces, or dashes (example: `628123456789`).

The terminal will then print a pairing code. On your phone:

1. Open **WhatsApp**
2. Go to **Settings → Linked Devices**
3. Tap **Link a Device**
4. Tap **Link with phone number instead**
5. Enter your number, then type in the pairing code shown in the terminal

Once linked, the bot will connect automatically and display the Cube Base banner in the terminal.

### 5. Try it out

Send a message to the linked number (or in a group it's part of):

```
.menu
.ping
```

---

## Project Structure

```
CubeBase/
├── index.js        # Bot entry point, connection, pairing, and logger
├── case.js         # Command handler (menu, ping, etc.)
├── package.json
└── session/         # Auth session files (created after first pairing)
```

---

## Adding New Commands

Open `case.js` and add a new `case` to the switch statement:

```js
case 'yourcommand': {
  await sock.sendMessage(from, { text: 'Your response here' }, { quoted: m });
  break;
}
```

---

## Notes

- The `session/` folder stores your authentication data. Do not share it or commit it to a public repository.
- If pairing fails, delete the `session/` folder and try again.
- This project is intended for educational and personal automation purposes. Use responsibly and in accordance with WhatsApp's Terms of Service.

---

<div align="center">

Made by **Li Xyraa**

</div>
