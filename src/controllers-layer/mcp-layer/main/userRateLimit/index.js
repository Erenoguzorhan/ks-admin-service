module.exports = (headers) => {
  // UserRateLimit Db Object Rest Api Router
  const userRateLimitMcpRouter = [];
  // getUserRateLimit controller
  userRateLimitMcpRouter.push(require("./get-userratelimit")(headers));
  // createUserRateLimit controller
  userRateLimitMcpRouter.push(require("./create-userratelimit")(headers));
  // updateUserRateLimit controller
  userRateLimitMcpRouter.push(require("./update-userratelimit")(headers));
  // deleteUserRateLimit controller
  userRateLimitMcpRouter.push(require("./delete-userratelimit")(headers));
  // listUserRateLimits controller
  userRateLimitMcpRouter.push(require("./list-userratelimits")(headers));
  return userRateLimitMcpRouter;
};
