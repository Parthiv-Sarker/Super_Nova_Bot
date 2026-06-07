const buttonHandler = require("../handlers/buttonHandler");
const modalHandler = require("../handlers/modalHandler");

module.exports = (client) => {
  client.on("interactionCreate", async (interaction) => {
    try {
      if (interaction.isButton()) {
        await buttonHandler(interaction);
      } else if (interaction.isModalSubmit()) {
        await modalHandler(interaction);
      }
    } catch (err) {
      console.error("[Interaction Error]:", err);
    }
  });
};
