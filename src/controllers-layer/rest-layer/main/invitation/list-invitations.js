const { ListInvitationsManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class ListInvitationsRestController extends AdminRestController {
  constructor(req, res) {
    super("listInvitations", "listinvitations", req, res);
    this.dataName = "invitations";
    this.crudType = "getList";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new ListInvitationsManager(this._req, "rest");
  }
}

const listInvitations = async (req, res, next) => {
  const listInvitationsRestController = new ListInvitationsRestController(
    req,
    res,
  );
  try {
    await listInvitationsRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = listInvitations;
