const { UpdateUserRateLimitManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class UpdateUserRateLimitRestController extends AdminRestController {
  constructor(req, res) {
    super("updateUserRateLimit", "updateuserratelimit", req, res);
    this.dataName = "userRateLimit";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateUserRateLimitManager(this._req, "rest");
  }
}

const updateUserRateLimit = async (req, res, next) => {
  const updateUserRateLimitRestController =
    new UpdateUserRateLimitRestController(req, res);
  try {
    await updateUserRateLimitRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateUserRateLimit;
