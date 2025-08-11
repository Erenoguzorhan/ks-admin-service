const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfUserRateLimitByField module", () => {
  let sandbox;
  let getIdListOfUserRateLimitByField;
  let UserRateLimitStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      userId: "example-type",
    };

    getIdListOfUserRateLimitByField = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/getIdListOfUserRateLimitByField",
      {
        models: { UserRateLimit: UserRateLimitStub },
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

  describe("getIdListOfUserRateLimitByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      UserRateLimitStub["userId"] = "string";
      const result = await getIdListOfUserRateLimitByField(
        "userId",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(UserRateLimitStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      UserRateLimitStub["userId"] = "string";
      const result = await getIdListOfUserRateLimitByField(
        "userId",
        "val",
        true,
      );
      const call = UserRateLimitStub.findAll.getCall(0);
      expect(call.args[0].where["userId"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfUserRateLimitByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      UserRateLimitStub["userId"] = 123; // expects number

      try {
        await getIdListOfUserRateLimitByField("userId", "wrong-type", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      UserRateLimitStub.findAll.resolves([]);
      UserRateLimitStub["userId"] = "string";

      try {
        await getIdListOfUserRateLimitByField("userId", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "UserRateLimit with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      UserRateLimitStub.findAll.rejects(new Error("query failed"));
      UserRateLimitStub["userId"] = "string";

      try {
        await getIdListOfUserRateLimitByField("userId", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
