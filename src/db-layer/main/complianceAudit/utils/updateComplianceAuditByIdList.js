const { HttpServerError } = require("common");

const { ComplianceAudit } = require("models");
const { Op } = require("sequelize");

const updateComplianceAuditByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await ComplianceAudit.update(dataClause, options);
    const complianceAuditIdList = rows.map((item) => item.id);
    return complianceAuditIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingComplianceAuditByIdList",
      err,
    );
  }
};

module.exports = updateComplianceAuditByIdList;
