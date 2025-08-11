const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { Invitation } = require("models");
const { Op } = require("sequelize");

const getIdListOfInvitationByField = async (fieldName, fieldValue, isArray) => {
  try {
    let isValidField = false;

    const invitationProperties = [
      "id",
      "inviteCode",
      "email",
      "invitedByUserId",
      "claimedByUserId",
      "createdAtInvite",
      "expiresAt",
      "status",
      "usedAt",
      "note",
    ];

    isValidField = invitationProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof Invitation[fieldName];

    if (typeof fieldValue !== expectedType) {
      throw new BadRequestError(
        `Invalid field value type for ${fieldName}. Expected ${expectedType}.`,
      );
    }

    const options = {
      where: isArray
        ? { [fieldName]: { [Op.contains]: [fieldValue] }, isActive: true }
        : { [fieldName]: fieldValue, isActive: true },
      attributes: ["id"],
    };

    let invitationIdList = await Invitation.findAll(options);

    if (!invitationIdList || invitationIdList.length === 0) {
      throw new NotFoundError(
        `Invitation with the specified criteria not found`,
      );
    }

    invitationIdList = invitationIdList.map((item) => item.id);
    return invitationIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingInvitationIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfInvitationByField;
