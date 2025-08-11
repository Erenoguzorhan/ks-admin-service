const { HttpServerError, BadRequestError } = require("common");

const { Invitation } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getInvitationListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const invitation = await Invitation.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!invitation || invitation.length === 0) return [];

    //      if (!invitation || invitation.length === 0) {
    //      throw new NotFoundError(
    //      `Invitation with the specified criteria not found`
    //  );
    //}

    return invitation.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingInvitationListByQuery",
      err,
    );
  }
};

module.exports = getInvitationListByQuery;
