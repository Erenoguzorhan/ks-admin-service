const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getUserRateLimitAggById module", () => {
  let sandbox;
  let getUserRateLimitAggById;
  let UserRateLimitStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test UserRateLimit" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      findOne: sandbox.stub().resolves({ getData: () => fakeData }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
      getCqrsJoins: sandbox.stub().resolves(),
    };

    getUserRateLimitAggById = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/getUserRateLimitAggById",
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
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getUserRateLimitAggById", () => {
    it("should return getData() with includes for single ID", async () => {
      const result = await getUserRateLimitAggById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(UserRateLimitStub.findOne);
      sinon.assert.calledOnce(UserRateLimitStub.getCqrsJoins);
    });

    it("should return mapped getData() for array of IDs", async () => {
      const result = await getUserRateLimitAggById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(UserRateLimitStub.findAll);
      sinon.assert.calledOnce(UserRateLimitStub.getCqrsJoins);
    });

    it("should return null if not found for single ID", async () => {
      UserRateLimitStub.findOne.resolves(null);
      const result = await getUserRateLimitAggById(fakeId);
      expect(result).to.equal(null);
    });

    it("should return empty array if input is array but no results", async () => {
      UserRateLimitStub.findAll.resolves([]);
      const result = await getUserRateLimitAggById(["nope"]);
      expect(result).to.deep.equal([]);
    });

    it("should return undefined if getData returns undefined in array items", async () => {
      UserRateLimitStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getUserRateLimitAggById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should return undefined if getData returns undefined in single ID", async () => {
      UserRateLimitStub.findOne.resolves({ getData: () => undefined });
      const result = await getUserRateLimitAggById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError on unexpected error (findOne)", async () => {
      UserRateLimitStub.findOne.rejects(new Error("fail"));
      try {
        await getUserRateLimitAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingUserRateLimitAggById",
        );
        expect(err.details.message).to.equal("fail");
      }
    });

    it("should throw HttpServerError on unexpected error (findAll)", async () => {
      UserRateLimitStub.findAll.rejects(new Error("all fail"));
      try {
        await getUserRateLimitAggById(["1"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingUserRateLimitAggById",
        );
        expect(err.details.message).to.equal("all fail");
      }
    });

    it("should throw HttpServerError if getCqrsJoins fails", async () => {
      UserRateLimitStub.getCqrsJoins.rejects(new Error("joins fail"));
      try {
        await getUserRateLimitAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingUserRateLimitAggById",
        );
        expect(err.details.message).to.equal("joins fail");
      }
    });
  });
});
