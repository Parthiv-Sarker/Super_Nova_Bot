const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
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
    const isApprove = customId.startsWith("approve_");
    const action = isApprove ? "approve" : "reject";
    const requestId = customId.slice(action.length + 1);

    const request = store.get(requestId);

    if (!request) {
      return interaction.reply({
        content: "❌ Request not found or already handled.",
        ephemeral: true,
      });
    }

    // Defer update immediately to prevent interaction timeout
    await interaction.deferUpdate();

    const member = await interaction.guild.members.fetch(request.userId).catch(() => null);
    const user = await interaction.client.users.fetch(request.userId).catch(() => null);
    const logChannel = interaction.client.channels.cache.get(process.env.LOG_CHANNEL);
    const actorName = interaction.user.globalName ?? interaction.user.username;

    if (!user) {
      return interaction.editReply({ content: "❌ Could not find the user.", components: [] });
    }

    if (isApprove) {
      if (member) {
        await member.roles.add(process.env.ACCESS_ROLE).catch(console.error);
      }
      await user.send({ embeds: [buildDmEmbed(true, request)] }).catch(() => {});
      await logChannel?.send({ embeds: [buildLogEmbed(true, user, request, actorName, interaction.user.displayAvatarURL())] });
    } else {
      await user.send({ embeds: [buildDmEmbed(false, request)] }).catch(() => {});
      await logChannel?.send({ embeds: [buildLogEmbed(false, user, request, actorName, interaction.user.displayAvatarURL())] });
    }

    store.delete(requestId);

    // ── Keep the original embed exactly as-is, only update color + footer ──
    const originalEmbed = interaction.message.embeds[0];
    const updatedEmbed = EmbedBuilder.from(originalEmbed)
      .setColor(isApprove ? 0x57f287 : 0xed4245)
      .setFooter({
        text: isApprove
          ? `✅ Approved by ${actorName}  •  Super Nova Access System`
          : `❌ Rejected by ${actorName}  •  Super Nova Access System`,
        iconURL: interaction.user.displayAvatarURL(),
      });

    // ── Disable the buttons rather than removing them ──────────────────────
    const disabledRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`approve_${requestId}`)
        .setLabel("Approve")
        .setEmoji("✅")
        .setStyle(ButtonStyle.Success)
        .setDisabled(true),
      new ButtonBuilder()
        .setCustomId(`reject_${requestId}`)
        .setLabel("Reject")
        .setEmoji("❌")
        .setStyle(ButtonStyle.Danger)
        .setDisabled(true),
    );

    await interaction.editReply({
      embeds: [updatedEmbed],
      components: [disabledRow],
    });
  }
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function buildDmEmbed(approved, request) {
  return new EmbedBuilder()
    .setColor(approved ? 0x57f287 : 0xed4245)
    .setTitle(approved ? "🎉 Access Request Approved!" : "❌ Access Request Rejected")
    .setDescription(
      approved
        ? "Your Aternos access request has been **approved**! You can now join the server."
        : "Unfortunately, your Aternos access request has been **rejected**.\nFeel free to re-apply if you believe this was a mistake."
    )
    .addFields(
      { name: "🖥️ Aternos Username", value: request.aternos, inline: true },
      { name: "🎮 Minecraft Username", value: request.minecraft, inline: true },
    )
    .setTimestamp();
}

function buildLogEmbed(approved, user, request, actorName, actorAvatar) {
  return new EmbedBuilder()
    .setColor(approved ? 0x57f287 : 0xed4245)
    .setTitle(approved ? "✅ Request Approved" : "❌ Request Rejected")
    .addFields(
      { name: "👤 Applicant", value: `${user.globalName ?? user.username} (<@${user.id}>)`, inline: false },
      { name: "🖥️ Aternos Username", value: request.aternos, inline: true },
      { name: "🎮 Minecraft Username", value: request.minecraft, inline: true },
      { name: "📋 Reason", value: request.reason, inline: false },
      { name: approved ? "✅ Approved By" : "❌ Rejected By", value: actorName, inline: true },
    )
    .setFooter({ text: "Super Nova • Access System", iconURL: actorAvatar })
    .setTimestamp();
}
