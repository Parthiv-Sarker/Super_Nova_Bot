require("dotenv").config();

const { Client, GatewayIntentBits } = require("discord.js");

const readyEvent = require("./events/ready");
const messageCreateEvent = require("./events/messageCreate");
const interactionCreateEvent = require("./events/interactionCreate");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Register events
readyEvent(client);
messageCreateEvent(client);
interactionCreateEvent(client);

client.login(process.env.TOKEN);
