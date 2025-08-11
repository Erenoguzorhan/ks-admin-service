const mainRouters = require("./main");
const sessionRouter = require("./session-router");
module.exports = {
  ...mainRouters,
  AdminServiceRestController: require("./AdminServiceRestController"),
  ...sessionRouter,
};
