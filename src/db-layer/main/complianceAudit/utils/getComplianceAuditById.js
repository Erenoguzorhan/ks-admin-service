const { HttpServerError } = require("common");

let { ComplianceAudit } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getComplianceAuditById = async (complianceAuditId) => {
  try {
    const complianceAudit = Array.isArray(complianceAuditId)
      ? await ComplianceAudit.findAll({
          where: {
            id: { [Op.in]: complianceAuditId },
            isActive: true,
          },
        })
      : await ComplianceAudit.findOne({
          where: {
            id: complianceAuditId,
            isActive: true,
          },
        });

    if (!complianceAudit) {
      return null;
    }
    return Array.isArray(complianceAuditId)
      ? complianceAudit.map((item) => item.getData())
      : complianceAudit.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingComplianceAuditById",
      err,
    );
  }
};

module.exports = getComplianceAuditById;
