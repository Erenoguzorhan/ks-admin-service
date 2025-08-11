const { ListUserRateLimitsManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class ListUserRateLimitsRestController extends AdminRestController {
  constructor(req, res) {
    super("listUserRateLimits", "listuserratelimits", req, res);
    this.dataName = "userRateLimits";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListUserRateLimitsManager(this._req, "rest");
  }
}

const listUserRateLimits = async (req, res, next) => {
  const listUserRateLimitsRestController = new ListUserRateLimitsRestController(
    req,
    res,
  );
  try {
    await listUserRateLimitsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listUserRateLimits;
