const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Contains per-user administrative rate limit overrides/settings for API usage. Allows admins to view, update, enforce, or reset user quota overrides.
const UserRateLimit = sequelize.define(
  "userRateLimit",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    userId: {
      // The user being throttled (auth.user relation)
      type: DataTypes.UUID,
      allowNull: false,
    },
    rateLimitPerMinute: {
      // API calls/minute (override, 0 means use system default)
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rateLimitPerHour: {
      // API calls/hour (override, 0 means use system default)
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rateLimitPerDay: {
      // API calls/day (override, 0 means use system default)
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    enforceCustomRateLimits: {
      // If true, overrides system/rules and enforces these per-user limits
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    lastModifiedByUserId: {
      // Admin userId (auth.user) who last updated this rate limit.
      type: DataTypes.UUID,
      allowNull: true,
    },
    note: {
      // Optional note regarding custom rate limit override.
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
        fields: ["userId"],
        where: { isActive: true },
      },
    ],
  },
);

module.exports = UserRateLimit;
