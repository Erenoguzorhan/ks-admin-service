const { HttpServerError, NotFoundError, BadRequestError } = require("common");

const { UserRateLimit } = require("models");
const { Op } = require("sequelize");

const getIdListOfUserRateLimitByField = async (
  fieldName,
  fieldValue,
  isArray,
) => {
  try {
    let isValidField = false;

    const userRateLimitProperties = [
      "id",
      "userId",
      "rateLimitPerMinute",
      "rateLimitPerHour",
      "rateLimitPerDay",
      "enforceCustomRateLimits",
      "lastModifiedByUserId",
      "note",
    ];

    isValidField = userRateLimitProperties.includes(fieldName);

    if (!isValidField) {
      throw new BadRequestError(`Invalid field name: ${fieldName}.`);
    }

    const expectedType = typeof UserRateLimit[fieldName];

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

    let userRateLimitIdList = await UserRateLimit.findAll(options);

    if (!userRateLimitIdList || userRateLimitIdList.length === 0) {
      throw new NotFoundError(
        `UserRateLimit with the specified criteria not found`,
      );
    }

    userRateLimitIdList = userRateLimitIdList.map((item) => item.id);
    return userRateLimitIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingUserRateLimitIdListByField",
      err,
    );
  }
};

module.exports = getIdListOfUserRateLimitByField;
