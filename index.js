require("dotenv").config();

const express = require("express");
const { Client, GatewayIntentBits } = require("discord.js");

const readyEvent = require("./events/ready");
const messageCreateEvent = require("./events/messageCreate");
const interactionCreateEvent = require("./events/interactionCreate");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Discord bot is running 🚀");
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Health server running on port ${PORT}`);
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

readyEvent(client);
messageCreateEvent(client);
interactionCreateEvent(client);

client.login(process.env.TOKEN);
