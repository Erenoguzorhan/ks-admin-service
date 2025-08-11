const AdminServiceRestController = require("./AdminServiceRestController");

module.exports = (name, routeName, req, res) => {
  const restController = new AdminServiceRestController(
    name,
    routeName,
    req,
    res,
  );
  return restController;
};
