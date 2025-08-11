const { GetComplianceAuditManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class GetComplianceAuditRestController extends AdminRestController {
  constructor(req, res) {
    super("getComplianceAudit", "getcomplianceaudit", req, res);
    this.dataName = "complianceAudit";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetComplianceAuditManager(this._req, "rest");
  }
}

const getComplianceAudit = async (req, res, next) => {
  const getComplianceAuditRestController = new GetComplianceAuditRestController(
    req,
    res,
  );
  try {
    await getComplianceAuditRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getComplianceAudit;
