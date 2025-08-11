const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getUserRateLimitByQuery module", () => {
  let sandbox;
  let getUserRateLimitByQuery;
  let UserRateLimitStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test UserRateLimit",
    getData: () => ({ id: fakeId, name: "Test UserRateLimit" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getUserRateLimitByQuery = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/getUserRateLimitByQuery",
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
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getUserRateLimitByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getUserRateLimitByQuery({ id: fakeId });

      expect(result).to.deep.equal({ id: fakeId, name: "Test UserRateLimit" });
      sinon.assert.calledOnce(UserRateLimitStub.findOne);
      sinon.assert.calledWith(UserRateLimitStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      UserRateLimitStub.findOne.resolves(null);

      const result = await getUserRateLimitByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(UserRateLimitStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getUserRateLimitByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getUserRateLimitByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      UserRateLimitStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getUserRateLimitByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingUserRateLimitByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      UserRateLimitStub.findOne.resolves({ getData: () => undefined });

      const result = await getUserRateLimitByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
