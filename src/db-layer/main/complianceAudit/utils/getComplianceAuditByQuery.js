const { HttpServerError, BadRequestError } = require("common");

const { ComplianceAudit } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getComplianceAuditByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const complianceAudit = await ComplianceAudit.findOne({
      where: { ...query, isActive: true },
    });

    if (!complianceAudit) return null;
    return complianceAudit.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingComplianceAuditByQuery",
      err,
    );
  }
};

module.exports = getComplianceAuditByQuery;
