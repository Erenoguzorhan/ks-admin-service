const { DeleteComplianceAuditManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class DeleteComplianceAuditRestController extends AdminRestController {
  constructor(req, res) {
    super("deleteComplianceAudit", "deletecomplianceaudit", req, res);
    this.dataName = "complianceAudit";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteComplianceAuditManager(this._req, "rest");
  }
}

const deleteComplianceAudit = async (req, res, next) => {
  const deleteComplianceAuditRestController =
    new DeleteComplianceAuditRestController(req, res);
  try {
    await deleteComplianceAuditRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteComplianceAudit;
