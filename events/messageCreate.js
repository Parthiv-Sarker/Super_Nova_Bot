const panelCommand = require("../commands/panel");

const PREFIX = "!";

const commands = {
  panel: panelCommand,
};

module.exports = (client) => {
  client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(PREFIX)) return;

    const [commandName, ...args] = message.content
      .slice(PREFIX.length)
      .trim()
      .split(/\s+/);

    const command = commands[commandName.toLowerCase()];
    if (!command) return;

    try {
      await command.execute(message, args);
    } catch (err) {
      console.error(`[Command Error] ${commandName}:`, err);
      message.reply("❌ Something went wrong running that command.").catch(() => {});
    }
  });
};
