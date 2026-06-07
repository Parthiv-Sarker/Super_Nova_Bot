const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require("discord.js");
const store = require("../utils/requestStore");

module.exports = async (interaction) => {
  const { customId } = interaction;

  // ── Open the access request modal ──────────────────────────────────────────
  if (customId === "request_access") {
    const modal = new ModalBuilder()
      .setCustomId("access_modal")
      .setTitle("Aternos Access Request");

    const aternosInput = new TextInputBuilder()
      .setCustomId("aternos")
      .setLabel("Aternos Username")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const minecraftInput = new TextInputBuilder()
      .setCustomId("minecraft")
      .setLabel("Minecraft Username")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const reasonInput = new TextInputBuilder()
      .setCustomId("reason")
      .setLabel("Reason")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(aternosInput),
      new ActionRowBuilder().addComponents(minecraftInput),
      new ActionRowBuilder().addComponents(reasonInput)
    );

    return interaction.showModal(modal);
  }

  // ── Approve / Reject ───────────────────────────────────────────────────────
  if (customId.startsWith("approve_") || customId.startsWith("reject_")) {
    const [action, requestId] = customId.split(/_(.+)/); // split on first _ only
    const request = store.get(requestId);

    if (!request) {
      return interaction.reply({ content: "❌ Request not found.", ephemeral: true });
    }

    const member = await interaction.guild.members.fetch(request.userId);
    const user = await interaction.client.users.fetch(request.userId);
    const logChannel = interaction.client.channels.cache.get(process.env.LOG_CHANNEL);

    if (action === "approve") {
      await member.roles.add(process.env.ACCESS_ROLE);
      await user.send("✅ Your Aternos access request has been approved.");

      await logChannel?.send({
        embeds: [buildLogEmbed("approve", user, request, interaction.user.tag)],
      });
    }

    if (action === "reject") {
      await user.send("❌ Your Aternos access request has been rejected.");

      await logChannel?.send({
        embeds: [buildLogEmbed("reject", user, request, interaction.user.tag)],
      });
    }

    store.delete(requestId);

    await interaction.update({
      content: `${action.toUpperCase()} by ${interaction.user.tag}`,
      embeds: interaction.message.embeds,
      components: [],
    });
  }
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function buildLogEmbed(action, user, request, actorTag) {
  const approved = action === "approve";

  return new EmbedBuilder()
    .setColor(approved ? "Green" : "Red")
    .setTitle(approved ? "✅ Request Approved" : "❌ Request Rejected")
    .addFields(
      { name: "Applicant", value: user.tag },
      { name: "Aternos Username", value: request.aternos, inline: true },
      { name: "Minecraft Username", value: request.minecraft, inline: true },
      { name: "Reason", value: request.reason },
      { name: approved ? "Approved By" : "Rejected By", value: actorTag }
    )
    .setTimestamp();
}
