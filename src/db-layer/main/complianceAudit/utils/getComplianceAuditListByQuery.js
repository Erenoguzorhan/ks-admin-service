const { HttpServerError, BadRequestError } = require("common");

const { ComplianceAudit } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getComplianceAuditListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const complianceAudit = await ComplianceAudit.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!complianceAudit || complianceAudit.length === 0) return [];

    //      if (!complianceAudit || complianceAudit.length === 0) {
    //      throw new NotFoundError(
    //      `ComplianceAudit with the specified criteria not found`
    //  );
    //}

    return complianceAudit.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingComplianceAuditListByQuery",
      err,
    );
  }
};

module.exports = getComplianceAuditListByQuery;
