const { ListComplianceAuditsManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class ListComplianceAuditsRestController extends AdminRestController {
  constructor(req, res) {
    super("listComplianceAudits", "listcomplianceaudits", req, res);
    this.dataName = "complianceAudits";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListComplianceAuditsManager(this._req, "rest");
  }
}

const listComplianceAudits = async (req, res, next) => {
  const listComplianceAuditsRestController =
    new ListComplianceAuditsRestController(req, res);
  try {
    await listComplianceAuditsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listComplianceAudits;
