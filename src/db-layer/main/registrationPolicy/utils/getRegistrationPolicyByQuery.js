const { HttpServerError, BadRequestError } = require("common");

const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getRegistrationPolicyByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const registrationPolicy = await RegistrationPolicy.findOne({
      where: query,
    });

    if (!registrationPolicy) return null;
    return registrationPolicy.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingRegistrationPolicyByQuery",
      err,
    );
  }
};

module.exports = getRegistrationPolicyByQuery;
