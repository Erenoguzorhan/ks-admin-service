const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");
const { Invitation } = require("models");
const { Op } = require("sequelize");

const getInvitationByInviteCode = async (inviteCode) => {
  try {
    const invitation = await Invitation.findOne({
      where: {
        inviteCode: inviteCode,
        isActive: true,
      },
    });

    if (!invitation) {
      return null;
    }
    return invitation.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingInvitationByInviteCode",
      err,
    );
  }
};

module.exports = getInvitationByInviteCode;
