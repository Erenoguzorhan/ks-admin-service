const { HttpServerError } = require("common");

let { Invitation } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getInvitationById = async (invitationId) => {
  try {
    const invitation = Array.isArray(invitationId)
      ? await Invitation.findAll({
          where: {
            id: { [Op.in]: invitationId },
            isActive: true,
          },
        })
      : await Invitation.findOne({
          where: {
            id: invitationId,
            isActive: true,
          },
        });

    if (!invitation) {
      return null;
    }
    return Array.isArray(invitationId)
      ? invitation.map((item) => item.getData())
      : invitation.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingInvitationById",
      err,
    );
  }
};

module.exports = getInvitationById;
