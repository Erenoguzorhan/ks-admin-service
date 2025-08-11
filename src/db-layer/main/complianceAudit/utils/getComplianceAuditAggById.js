const { HttpServerError, NotFoundError } = require("common");
const { hexaLogger } = require("common");

const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");
const { Op } = require("sequelize");

const getComplianceAuditAggById = async (complianceAuditId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const complianceAudit = Array.isArray(complianceAuditId)
      ? await ComplianceAudit.findAll({
          where: {
            id: { [Op.in]: complianceAuditId },
            isActive: true,
          },
          include: includes,
        })
      : await ComplianceAudit.findOne({
          where: {
            id: complianceAuditId,
            isActive: true,
          },
          include: includes,
        });

    if (!complianceAudit) {
      return null;
    }

    const complianceAuditData =
      Array.isArray(complianceAuditId) && complianceAuditId.length > 0
        ? complianceAudit.map((item) => item.getData())
        : complianceAudit.getData();
    await ComplianceAudit.getCqrsJoins(complianceAuditData);
    return complianceAuditData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingComplianceAuditAggById",
      err,
    );
  }
};

module.exports = getComplianceAuditAggById;
