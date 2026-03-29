require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection, REST, Routes } = require('discord.js');
const mongoose = require('mongoose');
const express = require('express');
const fs = require('fs');
const path = require('path');

// ─── Keep-alive ───────────────────────────────────────────────────────────────
const app = express();
app.get('/', (_, res) => res.send('<h1>ArenaBot — Online</h1>'));
app.listen(process.env.PORT || 3000, '0.0.0.0');

// ─── MongoDB ──────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;
mongoose.set('bufferCommands', false);

if (MONGO_URI && (MONGO_URI.startsWith('mongodb://') || MONGO_URI.startsWith('mongodb+srv://'))) {
    mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
        .then(() => console.log('✅ MongoDB connected'))
        .catch(e => console.warn('⚠️  MongoDB failed:', e.message, '— using memory storage'));
} else {
    console.log('ℹ️  MongoDB not configured — using in-memory storage (data resets on restart)');
}

// ─── Client ───────────────────────────────────────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

client.commands = new Collection();
const commandsArray = [];

// ─── Load Commands ────────────────────────────────────────────────────────────
function loadCommands(dir) {
    if (!fs.existsSync(dir)) return;
    for (const folder of fs.readdirSync(dir)) {
        const fp = path.join(dir, folder);
        if (!fs.statSync(fp).isDirectory()) continue;
        for (const file of fs.readdirSync(fp).filter(f => f.endsWith('.js'))) {
            try {
                const cmd = require(path.join(fp, file));
                if (cmd.data && cmd.execute) {
                    client.commands.set(cmd.data.name, cmd);
                    commandsArray.push(cmd.data.toJSON());
                    console.log(`  /${cmd.data.name}`);
                }
            } catch (e) {
                console.error(`  ✗ ${file}:`, e.message);
            }
        }
    }
}

console.log('Loading commands...');
loadCommands(path.join(__dirname, 'commands'));
console.log(`Total: ${commandsArray.length} commands\n`);

// ─── Load Events ──────────────────────────────────────────────────────────────
const evDir = path.join(__dirname, 'events');
if (fs.existsSync(evDir)) {
    for (const file of fs.readdirSync(evDir).filter(f => f.endsWith('.js'))) {
        const ev = require(path.join(evDir, file));
        const fn = (...args) => ev.execute(...args, client);
        ev.once ? client.once(ev.name, fn) : client.on(ev.name, fn);
    }
}

// ─── Ready ────────────────────────────────────────────────────────────────────
client.once('clientReady', async () => {
    const gc = client.guilds.cache.size;
    console.log(`✅ Logged in as ${client.user.tag} | ${gc} servers`);

    client.user.setPresence({ status: 'online', activities: [{ name: `${gc} servers | /help`, type: 3 }] });

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commandsArray });
        console.log(`✅ Synced ${commandsArray.length} commands`);
    } catch (e) {
        console.error('✗ Sync failed:', e.message);
    }
});

// ─── Error Handling ───────────────────────────────────────────────────────────
process.on('unhandledRejection', r => console.error('Unhandled rejection:', r));
process.on('uncaughtException', e => console.error('Uncaught exception:', e.message));
client.on('error', e => console.error('Client error:', e.message));

client.login(process.env.DISCORD_TOKEN);
