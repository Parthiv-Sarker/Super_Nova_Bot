const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const store = require("../utils/requestStore");

module.exports = async (interaction) => {
  if (interaction.customId !== "access_modal") return;

  const aternos = interaction.fields.getTextInputValue("aternos");
  const minecraft = interaction.fields.getTextInputValue("minecraft");
  const reason = interaction.fields.getTextInputValue("reason");

  const requestId = Date.now().toString();

  store.set(requestId, {
    userId: interaction.user.id,
    aternos,
    minecraft,
    reason,
  });

  const embed = new EmbedBuilder()
    .setColor("#57F287")
    .setTitle("📥 New Access Request")
    .addFields(
      { name: "User", value: `<@${interaction.user.id}>` },
      { name: "Aternos Username", value: aternos, inline: true },
      { name: "Minecraft Username", value: minecraft, inline: true },
      { name: "Reason", value: reason }
    )
    .setTimestamp();

  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`approve_${requestId}`)
      .setLabel("Approve")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`reject_${requestId}`)
      .setLabel("Reject")
      .setStyle(ButtonStyle.Danger)
  );

  const requestChannel = interaction.client.channels.cache.get(process.env.REQUEST_CHANNEL);

  await requestChannel?.send({ embeds: [embed], components: [buttons] });

  return interaction.reply({
    content: "✅ Your request has been submitted.",
    ephemeral: true,
  });
};
