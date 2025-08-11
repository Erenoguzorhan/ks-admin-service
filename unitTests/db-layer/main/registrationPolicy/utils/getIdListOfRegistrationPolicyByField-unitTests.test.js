const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfRegistrationPolicyByField module", () => {
  let sandbox;
  let getIdListOfRegistrationPolicyByField;
  let RegistrationPolicyStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      mode: "example-type",
    };

    getIdListOfRegistrationPolicyByField = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/getIdListOfRegistrationPolicyByField",
      {
        models: { RegistrationPolicy: RegistrationPolicyStub },
        common: {
          HttpServerError: class HttpServerError extends Error {
            constructor(msg, details) {
              super(msg);
              this.name = "HttpServerError";
              this.details = details;
            }
          },
          BadRequestError: class BadRequestError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "BadRequestError";
            }
          },
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getIdListOfRegistrationPolicyByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      RegistrationPolicyStub["mode"] = "string";
      const result = await getIdListOfRegistrationPolicyByField(
        "mode",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(RegistrationPolicyStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      RegistrationPolicyStub["mode"] = "string";
      const result = await getIdListOfRegistrationPolicyByField(
        "mode",
        "val",
        true,
      );
      const call = RegistrationPolicyStub.findAll.getCall(0);
      expect(call.args[0].where["mode"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfRegistrationPolicyByField(
          "nonexistentField",
          "x",
          false,
        );
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      RegistrationPolicyStub["mode"] = 123; // expects number

      try {
        await getIdListOfRegistrationPolicyByField("mode", "wrong-type", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      RegistrationPolicyStub.findAll.resolves([]);
      RegistrationPolicyStub["mode"] = "string";

      try {
        await getIdListOfRegistrationPolicyByField("mode", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "RegistrationPolicy with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      RegistrationPolicyStub.findAll.rejects(new Error("query failed"));
      RegistrationPolicyStub["mode"] = "string";

      try {
        await getIdListOfRegistrationPolicyByField("mode", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
