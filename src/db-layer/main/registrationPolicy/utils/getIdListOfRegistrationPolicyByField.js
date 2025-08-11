const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");

const getIdListOfRegistrationPolicyByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const registrationPolicyProperties = [
      "id",
      "mode",
      "setByUserId",
      "updatedAtPolicy",
      "note",
    ];

    isValidField = registrationPolicyProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof RegistrationPolicy[fieldName];

    if (typeof fieldValue !== expectedType) {
      throw new BadRequestError(
        `Invalid field value type for ${fieldName}. Expected ${expectedType}.`,
      );
    }

    const options = {
      where: isArray
        ? { [fieldName]: { [Op.contains]: [fieldValue] } }
        : { [fieldName]: fieldValue },
      attributes: ["id"],
    };

    let registrationPolicyIdList = await RegistrationPolicy.findAll(options);

    if (!registrationPolicyIdList || registrationPolicyIdList.length === 0) {
      throw new NotFoundError(
        `RegistrationPolicy with the specified criteria not found`,
      );
    }

    registrationPolicyIdList = registrationPolicyIdList.map((item) => item.id);
    return registrationPolicyIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingRegistrationPolicyIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfRegistrationPolicyByField;
