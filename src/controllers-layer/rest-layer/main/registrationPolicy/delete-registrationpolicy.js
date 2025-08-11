const { DeleteRegistrationPolicyManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class DeleteRegistrationPolicyRestController extends AdminRestController {
  constructor(req, res) {
    super("deleteRegistrationPolicy", "deleteregistrationpolicy", req, res);
    this.dataName = "registrationPolicy";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteRegistrationPolicyManager(this._req, "rest");
  }
}

const deleteRegistrationPolicy = async (req, res, next) => {
  const deleteRegistrationPolicyRestController =
    new DeleteRegistrationPolicyRestController(req, res);
  try {
    await deleteRegistrationPolicyRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteRegistrationPolicy;
