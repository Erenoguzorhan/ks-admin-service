const { DeleteUserRateLimitManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class DeleteUserRateLimitRestController extends AdminRestController {
  constructor(req, res) {
    super("deleteUserRateLimit", "deleteuserratelimit", req, res);
    this.dataName = "userRateLimit";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteUserRateLimitManager(this._req, "rest");
  }
}

const deleteUserRateLimit = async (req, res, next) => {
  const deleteUserRateLimitRestController =
    new DeleteUserRateLimitRestController(req, res);
  try {
    await deleteUserRateLimitRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteUserRateLimit;
