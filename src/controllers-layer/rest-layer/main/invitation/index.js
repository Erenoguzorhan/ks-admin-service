const express = require("express");

// Invitation Db Object Rest Api Router
const invitationRouter = express.Router();

// add Invitation controllers

// getInvitation controller
invitationRouter.get("/invitations/:invitationId", require("./get-invitation"));
// createInvitation controller
invitationRouter.post("/invitations", require("./create-invitation"));
// updateInvitation controller
invitationRouter.patch(
  "/invitations/:invitationId",
  require("./update-invitation"),
);
// deleteInvitation controller
invitationRouter.delete(
  "/invitations/:invitationId",
  require("./delete-invitation"),
);
// listInvitations controller
invitationRouter.get("/invitations", require("./list-invitations"));

module.exports = invitationRouter;
