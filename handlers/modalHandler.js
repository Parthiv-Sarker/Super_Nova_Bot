const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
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

  const user = interaction.user;
  const displayName = user.globalName ?? user.username;

  // ── Admin embed (with Approve/Reject buttons) ──────────────────────────────
  const adminEmbed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setAuthor({
      name: `${displayName} is requesting access`,
      iconURL: user.displayAvatarURL({ dynamic: true }),
    })
    .setTitle("📬 New Access Request")
    .setDescription(
      `> A new member wants to join the Aternos server.\n> Review the details below and approve or reject.`,
    )
    .addFields(
      { name: "👤 Discord User", value: `<@${user.id}>`, inline: true },
      { name: "🆔 User ID", value: `\`${user.id}\``, inline: true },
      { name: "\u200b", value: "\u200b", inline: true },
      {
        name: "🖥️ Aternos Username",
        value: `\`\`\`${aternos}\`\`\``,
        inline: true,
      },
      {
        name: "🎮 Minecraft Username",
        value: `\`\`\`${minecraft}\`\`\``,
        inline: true,
      },
      { name: "\u200b", value: "\u200b", inline: true },
      {
        name: "📋 Reason",
        value: reason.length > 200 ? reason.slice(0, 197) + "..." : reason,
        inline: false,
      },
    )
    .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 128 }))
    .setFooter({ text: `Super Nova • Access System  •  ID: ${requestId}` })
    .setTimestamp();

  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`approve_${requestId}`)
      .setLabel("Approve")
      .setEmoji("✅")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`reject_${requestId}`)
      .setLabel("Reject")
      .setEmoji("❌")
      .setStyle(ButtonStyle.Danger),
  );

  // → Approve/Reject buttons go to LOG_CHANNEL (admin-only channel)
  const logChannel = interaction.client.channels.cache.get(
    process.env.LOG_CHANNEL,
  );
  await logChannel?.send({ embeds: [adminEmbed], components: [buttons] });

  // → Public notification goes to REQUEST_CHANNEL (visible to everyone)
  const requestChannel = interaction.client.channels.cache.get(
    process.env.REQUEST_CHANNEL,
  );
  // await requestChannel?.send({
  //   embeds: [
  //     new EmbedBuilder()
  //       .setColor(0x5865f2)
  //       .setAuthor({
  //         name: `${displayName} submitted an access request`,
  //         iconURL: user.displayAvatarURL({ dynamic: true }),
  //       })
  //       .setDescription("📬 A new access request has been submitted and is **pending admin review**.")
  //       .setFooter({ text: "Super Nova • Access System" })
  //       .setTimestamp(),
  //   ],
  // });

  // → Ephemeral confirmation to the user
  return interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(0x5865f2)
        .setAuthor({
          name: `${displayName} submitted an access request`,
          iconURL: user.displayAvatarURL({ dynamic: true }),
        })
        .setDescription(
          "📬 A new access request has been submitted and is **pending admin review**.",
        )
        .setFooter({ text: "Super Nova • Access System" })
        .setTimestamp(),
    ],
    ephemeral: true,
  });
};
