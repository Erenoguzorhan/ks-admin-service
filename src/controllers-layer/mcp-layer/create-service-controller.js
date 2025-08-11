const AdminServiceMcpController = require("./AdminServiceMcpController");

module.exports = (name, routeName, params) => {
  const mcpController = new AdminServiceMcpController(name, routeName, params);
  return mcpController;
};
