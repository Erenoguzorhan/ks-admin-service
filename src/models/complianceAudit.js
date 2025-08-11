const { sequelize } = require("common");
const { DataTypes } = require("sequelize");

//Records system compliance audit events as triggered by admin: i18n coverage, password hashing, JWT/encryption enforcement, etc. Logs target, outcome, findings.
const ComplianceAudit = sequelize.define(
  "complianceAudit",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
    },
    auditType: {
      // Type of compliance area audited: 0 = i18n, 1 = password, 2 = jwt, 3 = other
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "i18n",
    },
    actorUserId: {
      // Admin userId (auth.user) who triggered the audit event.
      type: DataTypes.UUID,
      allowNull: false,
    },
    targetService: {
      // Service/system area audited (if applicable): e.g. 'localization', 'auth', or subsystem.
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      // Audit outcome: 0 = pass, 1 = fail, 2 = warning, 3 = not_applicable
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pass",
    },
    findings: {
      // Detailed findings/results of the audit: missing keys, summary, system notes.
      type: DataTypes.JSONB,
      allowNull: true,
    },
    note: {
      // Optional note about the audit run.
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
    indexes: [],
  },
);

module.exports = ComplianceAudit;
