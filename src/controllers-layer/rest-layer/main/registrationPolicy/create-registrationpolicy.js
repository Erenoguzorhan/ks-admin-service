const { CreateRegistrationPolicyManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class CreateRegistrationPolicyRestController extends AdminRestController {
  constructor(req, res) {
    super("createRegistrationPolicy", "createregistrationpolicy", req, res);
    this.dataName = "registrationPolicy";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateRegistrationPolicyManager(this._req, "rest");
  }
}

const createRegistrationPolicy = async (req, res, next) => {
  const createRegistrationPolicyRestController =
    new CreateRegistrationPolicyRestController(req, res);
  try {
    await createRegistrationPolicyRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createRegistrationPolicy;
