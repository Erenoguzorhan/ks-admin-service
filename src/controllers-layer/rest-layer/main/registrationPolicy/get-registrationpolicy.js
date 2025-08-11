const { GetRegistrationPolicyManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class GetRegistrationPolicyRestController extends AdminRestController {
  constructor(req, res) {
    super("getRegistrationPolicy", "getregistrationpolicy", req, res);
    this.dataName = "registrationPolicy";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetRegistrationPolicyManager(this._req, "rest");
  }
}

const getRegistrationPolicy = async (req, res, next) => {
  const getRegistrationPolicyRestController =
    new GetRegistrationPolicyRestController(req, res);
  try {
    await getRegistrationPolicyRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getRegistrationPolicy;
