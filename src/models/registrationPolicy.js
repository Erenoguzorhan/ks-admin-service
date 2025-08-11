const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//System-wide registration mode policy: tracks whether new users must be invited or may self-register. Also logs who set the mode and when.
const RegistrationPolicy = sequelize.define(
  "registrationPolicy",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    mode: {
      // Current registration mode: 0 = self-service, 1 = invite-only
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "selfService",
    },
    setByUserId: {
      // UserID (admin) who last set this policy. References auth.user.
      type: DataTypes.UUID,
      allowNull: false,
    },
    updatedAtPolicy: {
      // Time registration policy was changed.
      type: DataTypes.DATE,
      allowNull: false,
    },
    note: {
      // Optional internal note about policy change.
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    indexes: [],
  },
);

module.exports = RegistrationPolicy;
