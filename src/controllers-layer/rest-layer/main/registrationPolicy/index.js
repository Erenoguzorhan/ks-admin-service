const express = require("express");

// RegistrationPolicy Db Object Rest Api Router
const registrationPolicyRouter = express.Router();

// add RegistrationPolicy controllers

// getRegistrationPolicy controller
registrationPolicyRouter.get(
  "/registrationpolicies/:registrationPolicyId",
  require("./get-registrationpolicy"),
);
// createRegistrationPolicy controller
registrationPolicyRouter.post(
  "/registrationpolicies",
  require("./create-registrationpolicy"),
);
// updateRegistrationPolicy controller
registrationPolicyRouter.patch(
  "/registrationpolicies/:registrationPolicyId",
  require("./update-registrationpolicy"),
);
// deleteRegistrationPolicy controller
registrationPolicyRouter.delete(
  "/registrationpolicies/:registrationPolicyId",
  require("./delete-registrationpolicy"),
);

module.exports = registrationPolicyRouter;
