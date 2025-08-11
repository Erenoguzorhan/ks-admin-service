const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getUserRateLimitCountByQuery module", () => {
  let sandbox;
  let getUserRateLimitCountByQuery;
  let UserRateLimitStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      count: sandbox.stub(),
      sum: sandbox.stub(),
      avg: sandbox.stub(),
      min: sandbox.stub(),
      max: sandbox.stub(),
    };

    getUserRateLimitCountByQuery = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/getUserRateLimitStatsByQuery",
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
          hexaLogger: { insertError: sandbox.stub() },
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getUserRateLimitCountByQuery", () => {
    const query = { isActive: true };

    it("should return count if stats is ['count']", async () => {
      UserRateLimitStub.count.resolves(10);
      const result = await getUserRateLimitCountByQuery(query, ["count"]);
      expect(result).to.equal(10);
    });

    it("should return single sum result if stats is ['sum(price)']", async () => {
      UserRateLimitStub.sum.resolves(100);
      const result = await getUserRateLimitCountByQuery(query, ["sum(price)"]);
      expect(result).to.equal(100);
    });

    it("should return single avg result if stats is ['avg(score)']", async () => {
      UserRateLimitStub.avg.resolves(42);
      const result = await getUserRateLimitCountByQuery(query, ["avg(score)"]);
      expect(result).to.equal(42);
    });

    it("should return single min result if stats is ['min(height)']", async () => {
      UserRateLimitStub.min.resolves(1);
      const result = await getUserRateLimitCountByQuery(query, ["min(height)"]);
      expect(result).to.equal(1);
    });

    it("should return single max result if stats is ['max(weight)']", async () => {
      UserRateLimitStub.max.resolves(99);
      const result = await getUserRateLimitCountByQuery(query, ["max(weight)"]);
      expect(result).to.equal(99);
    });

    it("should return object for multiple stats", async () => {
      UserRateLimitStub.count.resolves(5);
      UserRateLimitStub.sum.resolves(150);
      UserRateLimitStub.avg.resolves(75);

      const result = await getUserRateLimitCountByQuery(query, [
        "count",
        "sum(price)",
        "avg(score)",
      ]);

      expect(result).to.deep.equal({
        count: 5,
        "sum-price": 150,
        "avg-score": 75,
      });
    });

    it("should fallback to count if stats is empty", async () => {
      UserRateLimitStub.count.resolves(7);
      const result = await getUserRateLimitCountByQuery(query, []);
      expect(result).to.equal(7);
    });

    it("should fallback to count if stats has no valid entry", async () => {
      UserRateLimitStub.count.resolves(99);
      const result = await getUserRateLimitCountByQuery(query, ["unknown()"]);
      expect(result).to.equal(99);
    });

    it("should wrap error in HttpServerError if count fails", async () => {
      UserRateLimitStub.count.rejects(new Error("count failed"));
      try {
        await getUserRateLimitCountByQuery(query, ["count"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingUserRateLimitStatsByQuery",
        );
        expect(err.details.message).to.equal("count failed");
      }
    });

    it("should wrap error in HttpServerError if sum fails", async () => {
      UserRateLimitStub.sum.rejects(new Error("sum failed"));
      try {
        await getUserRateLimitCountByQuery(query, ["sum(price)"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("sum failed");
      }
    });
  });
});
