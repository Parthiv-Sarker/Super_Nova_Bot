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
      .setColor(0x5865f2)
      .setTitle("🌐  Aternos Server Access")
      .setDescription(
        [
          "## Want to join our Minecraft server?",
          "",
          "Fill out a quick access request and our staff will review it shortly.",
          "",
          "**What you'll need:**",
          "> 🖥️ Your **Aternos** username",
          "> 🎮 Your **Minecraft** username",
          "> 📋 A brief **reason** for joining",
          "",
          "*Once approved, you'll receive a DM and the Minecraft role automatically.*",
        ].join("\n"),
      )
      .setImage(
        "https://res.cloudinary.com/techverse/image/upload/v1780809751/ChatGPT_Image_Jul_7_2025_12_49_42_PM_bzo3kk.png",
      ) // optional — remove if no banner
      .setFooter({
        text: "Super Nova • Minecraft Access System",
        iconURL: message.guild.iconURL({ dynamic: true }) ?? undefined,
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("request_access")
        .setLabel("Request Access")
        .setEmoji("📬")
        .setStyle(ButtonStyle.Primary),
    );

    // Delete the !panel command message so the channel stays clean
    await message.delete().catch(() => {});

    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
