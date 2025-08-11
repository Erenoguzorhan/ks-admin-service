const { CreateInvitationManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class CreateInvitationRestController extends AdminRestController {
  constructor(req, res) {
    super("createInvitation", "createinvitation", req, res);
    this.dataName = "invitation";
    this.crudType = "create";
    this.status = 201;
    this.httpMethod = "POST";
  }

  createApiManager() {
    return new CreateInvitationManager(this._req, "rest");
  }
}

const createInvitation = async (req, res, next) => {
  const createInvitationRestController = new CreateInvitationRestController(
    req,
    res,
  );
  try {
    await createInvitationRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = createInvitation;
