const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getUserRateLimitByUserId module", () => {
  let sandbox;
  let getUserRateLimitByUserId;
  let UserRateLimitStub;

  const mockData = { id: "123", name: "Test UserRateLimit" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      findOne: sandbox.stub().resolves({
        getData: () => mockData,
      }),
    };

    getUserRateLimitByUserId = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/getUserRateLimitByUserId",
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
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getUserRateLimitByUserId", () => {
    it("should return getData() if userRateLimit is found", async () => {
      const result = await getUserRateLimitByUserId("some-key");
      expect(result).to.deep.equal(mockData);
      sinon.assert.calledOnce(UserRateLimitStub.findOne);
      sinon.assert.calledWithMatch(UserRateLimitStub.findOne, {
        where: { userId: "some-key" },
      });
    });

    it("should return null if userRateLimit is not found", async () => {
      UserRateLimitStub.findOne.resolves(null);
      const result = await getUserRateLimitByUserId("missing-key");
      expect(result).to.equal(null);
    });

    it("should return undefined if getData returns undefined", async () => {
      UserRateLimitStub.findOne.resolves({ getData: () => undefined });
      const result = await getUserRateLimitByUserId("key");
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError if findOne throws", async () => {
      UserRateLimitStub.findOne.rejects(new Error("db failure"));

      try {
        await getUserRateLimitByUserId("key");
        throw new Error("Expected to throw");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingUserRateLimitByUserId",
        );
        expect(err.details.message).to.equal("db failure");
      }
    });
  });
});
