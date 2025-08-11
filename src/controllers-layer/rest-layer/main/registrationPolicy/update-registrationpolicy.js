const { UpdateRegistrationPolicyManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class UpdateRegistrationPolicyRestController extends AdminRestController {
  constructor(req, res) {
    super("updateRegistrationPolicy", "updateregistrationpolicy", req, res);
    this.dataName = "registrationPolicy";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateRegistrationPolicyManager(this._req, "rest");
  }
}

const updateRegistrationPolicy = async (req, res, next) => {
  const updateRegistrationPolicyRestController =
    new UpdateRegistrationPolicyRestController(req, res);
  try {
    await updateRegistrationPolicyRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateRegistrationPolicy;
