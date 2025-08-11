const mainMcpRouters = require("./main");
const sessionRouter = require("./session-router");
module.exports = (headers) => {
  return {
    ...mainMcpRouters(headers),
    AdminServiceMcpController: require("./AdminServiceMcpController"),
    ...sessionRouter,
  };
};
