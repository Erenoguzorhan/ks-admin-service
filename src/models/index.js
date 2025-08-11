const { DataTypes } = require("sequelize");
const { getEnumValue } = require("serviceCommon");
const { ElasticIndexer } = require("serviceCommon");
const updateElasticIndexMappings = require("./elastic-index");
const { hexaLogger } = require("common");

const RegistrationPolicy = require("./registrationPolicy");
const Invitation = require("./invitation");
const UserRateLimit = require("./userRateLimit");
const ComplianceAudit = require("./complianceAudit");

RegistrationPolicy.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const modeOptions = ["selfService", "inviteOnly"];
  const dataTypemodeRegistrationPolicy = typeof data.mode;
  const enumIndexmodeRegistrationPolicy =
    dataTypemodeRegistrationPolicy === "string"
      ? modeOptions.indexOf(data.mode)
      : data.mode;
  data.mode_idx = enumIndexmodeRegistrationPolicy;
  data.mode =
    enumIndexmodeRegistrationPolicy > -1
      ? modeOptions[enumIndexmodeRegistrationPolicy]
      : undefined;

  return data;
};

Invitation.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const statusOptions = ["active", "used", "expired", "cancelled"];
  const dataTypestatusInvitation = typeof data.status;
  const enumIndexstatusInvitation =
    dataTypestatusInvitation === "string"
      ? statusOptions.indexOf(data.status)
      : data.status;
  data.status_idx = enumIndexstatusInvitation;
  data.status =
    enumIndexstatusInvitation > -1
      ? statusOptions[enumIndexstatusInvitation]
      : undefined;

  return data;
};

UserRateLimit.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  return data;
};

ComplianceAudit.prototype.getData = function () {
  const data = this.dataValues;

  for (const key of Object.keys(data)) {
    if (key.startsWith("json_")) {
      data[key] = JSON.parse(data[key]);
      const newKey = key.slice(5);
      data[newKey] = data[key];
      delete data[key];
    }
  }

  // set enum Index and enum value
  const auditTypeOptions = ["i18n", "password", "jwt", "other"];
  const dataTypeauditTypeComplianceAudit = typeof data.auditType;
  const enumIndexauditTypeComplianceAudit =
    dataTypeauditTypeComplianceAudit === "string"
      ? auditTypeOptions.indexOf(data.auditType)
      : data.auditType;
  data.auditType_idx = enumIndexauditTypeComplianceAudit;
  data.auditType =
    enumIndexauditTypeComplianceAudit > -1
      ? auditTypeOptions[enumIndexauditTypeComplianceAudit]
      : undefined;
  // set enum Index and enum value
  const statusOptions = ["pass", "fail", "warning", "not_applicable"];
  const dataTypestatusComplianceAudit = typeof data.status;
  const enumIndexstatusComplianceAudit =
    dataTypestatusComplianceAudit === "string"
      ? statusOptions.indexOf(data.status)
      : data.status;
  data.status_idx = enumIndexstatusComplianceAudit;
  data.status =
    enumIndexstatusComplianceAudit > -1
      ? statusOptions[enumIndexstatusComplianceAudit]
      : undefined;

  return data;
};

module.exports = {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
  updateElasticIndexMappings,
};
