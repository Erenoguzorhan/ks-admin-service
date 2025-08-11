const AdminServiceGrpcController = require("./AdminServiceGrpcController");

module.exports = (name, routeName, call, callback) => {
  const grpcController = new AdminServiceGrpcController(
    name,
    routeName,
    call,
    callback,
  );
  return grpcController;
};
