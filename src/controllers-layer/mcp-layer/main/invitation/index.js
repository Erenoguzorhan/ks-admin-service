module.exports = (headers) => {
  // Invitation Db Object Rest Api Router
  const invitationMcpRouter = [];
  // getInvitation controller
  invitationMcpRouter.push(require("./get-invitation")(headers));
  // createInvitation controller
  invitationMcpRouter.push(require("./create-invitation")(headers));
  // updateInvitation controller
  invitationMcpRouter.push(require("./update-invitation")(headers));
  // deleteInvitation controller
  invitationMcpRouter.push(require("./delete-invitation")(headers));
  // listInvitations controller
  invitationMcpRouter.push(require("./list-invitations")(headers));
  return invitationMcpRouter;
};
