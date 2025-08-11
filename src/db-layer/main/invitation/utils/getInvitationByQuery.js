const { HttpServerError, BadRequestError } = require("common");

const { Invitation } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getInvitationByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const invitation = await Invitation.findOne({
      where: { ...query, isActive: true },
    });

    if (!invitation) return null;
    return invitation.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingInvitationByQuery",
      err,
    );
  }
};

module.exports = getInvitationByQuery;
