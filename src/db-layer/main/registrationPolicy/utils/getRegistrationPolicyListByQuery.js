const { HttpServerError, BadRequestError } = require("common");

const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getRegistrationPolicyListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const registrationPolicy = await RegistrationPolicy.findAll({
      where: query,
    });

    //should i add not found error or only return empty array?
    if (!registrationPolicy || registrationPolicy.length === 0) return [];

    //      if (!registrationPolicy || registrationPolicy.length === 0) {
    //      throw new NotFoundError(
    //      `RegistrationPolicy with the specified criteria not found`
    //  );
    //}

    return registrationPolicy.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingRegistrationPolicyListByQuery",
      err,
    );
  }
};

module.exports = getRegistrationPolicyListByQuery;
