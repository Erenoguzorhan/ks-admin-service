const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { ComplianceAudit } = require("models");
const { Op } = require("sequelize");

const getIdListOfComplianceAuditByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const complianceAuditProperties = [
      "id",
      "auditType",
      "actorUserId",
      "targetService",
      "status",
      "findings",
      "note",
    ];

    isValidField = complianceAuditProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof ComplianceAudit[fieldName];

    if (typeof fieldValue !== expectedType) {
      throw new BadRequestError(
        `Invalid field value type for ${fieldName}. Expected ${expectedType}.`,
      );
    }

    const options = {
      where: isArray
        ? { [fieldName]: { [Op.contains]: [fieldValue] }, isActive: true }
        : { [fieldName]: fieldValue, isActive: true },
      attributes: ["id"],
    };

    let complianceAuditIdList = await ComplianceAudit.findAll(options);

    if (!complianceAuditIdList || complianceAuditIdList.length === 0) {
      throw new NotFoundError(
        `ComplianceAudit with the specified criteria not found`,
      );
    }

    complianceAuditIdList = complianceAuditIdList.map((item) => item.id);
    return complianceAuditIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingComplianceAuditIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfComplianceAuditByField;
