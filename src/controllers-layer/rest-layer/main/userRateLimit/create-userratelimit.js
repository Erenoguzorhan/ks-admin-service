const { CreateUserRateLimitManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class CreateUserRateLimitRestController extends AdminRestController {
  constructor(req, res) {
    super("createUserRateLimit", "createuserratelimit", req, res);
    this.dataName = "userRateLimit";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateUserRateLimitManager(this._req, "rest");
  }
}

const createUserRateLimit = async (req, res, next) => {
  const createUserRateLimitRestController =
    new CreateUserRateLimitRestController(req, res);
  try {
    await createUserRateLimitRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createUserRateLimit;
