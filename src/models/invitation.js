const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Tracks invitations for new user registration: invitation code, intended email, who invited, status, expiry, and claims; supports invite-only onboard audit and eligibility enforcement.
const Invitation = sequelize.define(
  "invitation",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    inviteCode: {
      // Unique code for invitation (human or system-generated)
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      // Intended email address for registration.
      type: DataTypes.STRING,
      allowNull: false,
    },
    invitedByUserId: {
      // Admin userId (auth.user) who generated this invitation.
      type: DataTypes.UUID,
      allowNull: false,
    },
    claimedByUserId: {
      // UserId of the target user who ultimately claimed this invitation (nullable until registration). References auth.user.
      type: DataTypes.UUID,
      allowNull: true,
    },
    createdAtInvite: {
      // Timestamp when the invitation was generated.
      type: DataTypes.DATE,
      allowNull: false,
    },
    expiresAt: {
      // Timestamp when the invitation expires.
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      // Invitation status: 0 = active, 1 = used, 2 = expired, 3 = cancelled.
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "active",
    },
    usedAt: {
      // Timestamp when invite was claimed/used (nullable until claimed)
      type: DataTypes.DATE,
      allowNull: true,
    },
    note: {
      // Internal note or comment on invitation event.
      type: DataTypes.STRING,
      allowNull: true,
    },
    isActive: {
      // isActive property will be set to false when deleted
      // so that the document will be archived
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: true,
    },
  },
  {
    indexes: [
      {
        unique: true,
        fields: ["inviteCode"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = Invitation;
