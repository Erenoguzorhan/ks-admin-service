const { UpdateComplianceAuditManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class UpdateComplianceAuditRestController extends AdminRestController {
  constructor(req, res) {
    super("updateComplianceAudit", "updatecomplianceaudit", req, res);
    this.dataName = "complianceAudit";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateComplianceAuditManager(this._req, "rest");
  }
}

const updateComplianceAudit = async (req, res, next) => {
  const updateComplianceAuditRestController =
    new UpdateComplianceAuditRestController(req, res);
  try {
    await updateComplianceAuditRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateComplianceAudit;
