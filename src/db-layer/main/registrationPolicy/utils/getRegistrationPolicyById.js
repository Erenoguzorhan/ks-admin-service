const { HttpServerError } = require("common");

let { RegistrationPolicy } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getRegistrationPolicyById = async (registrationPolicyId) => {
  try {
    const registrationPolicy = Array.isArray(registrationPolicyId)
      ? await RegistrationPolicy.findAll({
          where: {
            id: { [Op.in]: registrationPolicyId },
          },
        })
      : await RegistrationPolicy.findByPk(registrationPolicyId);

    if (!registrationPolicy) {
      return null;
    }
    return Array.isArray(registrationPolicyId)
      ? registrationPolicy.map((item) => item.getData())
      : registrationPolicy.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingRegistrationPolicyById",
      err,
    );
  }
};

module.exports = getRegistrationPolicyById;
