const express = require("express");

// UserRateLimit Db Object Rest Api Router
const userRateLimitRouter = express.Router();

// add UserRateLimit controllers

// getUserRateLimit controller
userRateLimitRouter.get(
  "/userratelimits/:userRateLimitId",
  require("./get-userratelimit"),
);
// createUserRateLimit controller
userRateLimitRouter.post("/userratelimits", require("./create-userratelimit"));
// updateUserRateLimit controller
userRateLimitRouter.patch(
  "/userratelimits/:userRateLimitId",
  require("./update-userratelimit"),
);
// deleteUserRateLimit controller
userRateLimitRouter.delete(
  "/userratelimits/:userRateLimitId",
  require("./delete-userratelimit"),
);
// listUserRateLimits controller
userRateLimitRouter.get("/userratelimits", require("./list-userratelimits"));

module.exports = userRateLimitRouter;
