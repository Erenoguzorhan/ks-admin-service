const { HttpServerError, NotFoundError } = require("common");
const { hexaLogger } = require("common");

const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");
const { Op } = require("sequelize");

const getRegistrationPolicyAggById = async (registrationPolicyId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const registrationPolicy = Array.isArray(registrationPolicyId)
      ? await RegistrationPolicy.findAll({
          where: {
            id: { [Op.in]: registrationPolicyId },
          },
          include: includes,
        })
      : await RegistrationPolicy.findByPk(registrationPolicyId, {
          include: includes,
        });

    if (!registrationPolicy) {
      return null;
    }

    const registrationPolicyData =
      Array.isArray(registrationPolicyId) && registrationPolicyId.length > 0
        ? registrationPolicy.map((item) => item.getData())
        : registrationPolicy.getData();
    await RegistrationPolicy.getCqrsJoins(registrationPolicyData);
    return registrationPolicyData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingRegistrationPolicyAggById",
      err,
    );
  }
};

module.exports = getRegistrationPolicyAggById;
