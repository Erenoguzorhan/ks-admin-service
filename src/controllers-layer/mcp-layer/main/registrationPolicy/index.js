module.exports = (headers) => {
  // RegistrationPolicy Db Object Rest Api Router
  const registrationPolicyMcpRouter = [];
  // getRegistrationPolicy controller
  registrationPolicyMcpRouter.push(
    require("./get-registrationpolicy")(headers),
  );
  // createRegistrationPolicy controller
  registrationPolicyMcpRouter.push(
    require("./create-registrationpolicy")(headers),
  );
  // updateRegistrationPolicy controller
  registrationPolicyMcpRouter.push(
    require("./update-registrationpolicy")(headers),
  );
  // deleteRegistrationPolicy controller
  registrationPolicyMcpRouter.push(
    require("./delete-registrationpolicy")(headers),
  );
  return registrationPolicyMcpRouter;
};
