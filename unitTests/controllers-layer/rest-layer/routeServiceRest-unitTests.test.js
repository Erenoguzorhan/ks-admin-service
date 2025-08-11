const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//For these tests to work we need to export GetRegistrationPolicyRestController also from file getregistrationpolicy.js
describe("GetRegistrationPolicyRestController", () => {
  let GetRegistrationPolicyRestController, getRegistrationPolicy;
  let GetRegistrationPolicyManagerStub, processRequestStub;
  let req, res, next;

  beforeEach(() => {
    req = { requestId: "req-456" };
    res = {
      status: sinon.stub().returnsThis(),
      send: sinon.stub(),
    };
    next = sinon.stub();

    // Stub for GetRegistrationPolicyManager constructor
    GetRegistrationPolicyManagerStub = sinon.stub();

    // Stub for processRequest inherited from RestController
    processRequestStub = sinon.stub();

    // Proxyquire module under test with mocks
    ({ GetRegistrationPolicyRestController, getRegistrationPolicy } =
      proxyquire(
        "../../../src/controllers-layer/rest-layer/main/registrationPolicy/get-registrationpolicy.js",
        {
          serviceCommon: {
            HexaLogTypes: {},
            hexaLogger: { insertInfo: sinon.stub(), insertError: sinon.stub() },
          },
          managers: {
            GetRegistrationPolicyManager: GetRegistrationPolicyManagerStub,
          },
          "../../AdminServiceRestController": class {
            constructor(name, routeName, _req, _res, _next) {
              this.name = name;
              this.routeName = routeName;
              this._req = _req;
              this._res = _res;
              this._next = _next;
              this.processRequest = processRequestStub;
            }
          },
        },
      ));
  });

  afterEach(() => {
    sinon.restore();
  });

  describe("GetRegistrationPolicyRestController class", () => {
    it("should extend RestController with correct values", () => {
      const controller = new GetRegistrationPolicyRestController(
        req,
        res,
        next,
      );

      expect(controller.name).to.equal("getRegistrationPolicy");
      expect(controller.routeName).to.equal("getregistrationpolicy");
      expect(controller.dataName).to.equal("registrationPolicy");
      expect(controller.crudType).to.equal("get");
      expect(controller.status).to.equal(200);
      expect(controller.httpMethod).to.equal("GET");
    });

    it("should create GetRegistrationPolicyManager in createApiManager()", () => {
      const controller = new GetRegistrationPolicyRestController(
        req,
        res,
        next,
      );
      controller._req = req;

      controller.createApiManager();

      expect(
        GetRegistrationPolicyManagerStub.calledOnceWithExactly(req, "rest"),
      ).to.be.true;
    });
  });

  describe("getRegistrationPolicy function", () => {
    it("should create instance and call processRequest", async () => {
      await getRegistrationPolicy(req, res, next);

      expect(processRequestStub.calledOnce).to.be.true;
    });
  });
});
