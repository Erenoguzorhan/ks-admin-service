const { CreateComplianceAuditManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class CreateComplianceAuditRestController extends AdminRestController {
  constructor(req, res) {
    super("createComplianceAudit", "createcomplianceaudit", req, res);
    this.dataName = "complianceAudit";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateComplianceAuditManager(this._req, "rest");
  }
}

const createComplianceAudit = async (req, res, next) => {
  const createComplianceAuditRestController =
    new CreateComplianceAuditRestController(req, res);
  try {
    await createComplianceAuditRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createComplianceAudit;
