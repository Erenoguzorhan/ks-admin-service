const { HttpServerError, NotFoundError } = require("common");
const { hexaLogger } = require("common");

const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");
const { Op } = require("sequelize");

const getInvitationAggById = async (invitationId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const invitation = Array.isArray(invitationId)
      ? await Invitation.findAll({
          where: {
            id: { [Op.in]: invitationId },
            isActive: true,
          },
          include: includes,
        })
      : await Invitation.findOne({
          where: {
            id: invitationId,
            isActive: true,
          },
          include: includes,
        });

    if (!invitation) {
      return null;
    }

    const invitationData =
      Array.isArray(invitationId) && invitationId.length > 0
        ? invitation.map((item) => item.getData())
        : invitation.getData();
    await Invitation.getCqrsJoins(invitationData);
    return invitationData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingInvitationAggById",
      err,
    );
  }
};

module.exports = getInvitationAggById;
