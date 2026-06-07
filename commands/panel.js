const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

module.exports = {
  name: "panel",
  description: "Sends the Aternos access request panel.",

  async execute(message) {
    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("🌐 Aternos Access Requests")
      .setDescription(
        "Need access to the Aternos server?\n\nClick the button below and fill out the request form.",
      )
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("request_access")
        .setLabel("Request Access")
        .setEmoji("📥")
        .setStyle(ButtonStyle.Primary),
    );

    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
