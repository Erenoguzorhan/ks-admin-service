const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getRegistrationPolicyCountByQuery module", () => {
  let sandbox;
  let getRegistrationPolicyCountByQuery;
  let RegistrationPolicyStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      count: sandbox.stub(),
      sum: sandbox.stub(),
      avg: sandbox.stub(),
      min: sandbox.stub(),
      max: sandbox.stub(),
    };

    getRegistrationPolicyCountByQuery = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/getRegistrationPolicyStatsByQuery",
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
          hexaLogger: { insertError: sandbox.stub() },
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getRegistrationPolicyCountByQuery", () => {
    const query = { isActive: true };

    it("should return count if stats is ['count']", async () => {
      RegistrationPolicyStub.count.resolves(10);
      const result = await getRegistrationPolicyCountByQuery(query, ["count"]);
      expect(result).to.equal(10);
    });

    it("should return single sum result if stats is ['sum(price)']", async () => {
      RegistrationPolicyStub.sum.resolves(100);
      const result = await getRegistrationPolicyCountByQuery(query, [
        "sum(price)",
      ]);
      expect(result).to.equal(100);
    });

    it("should return single avg result if stats is ['avg(score)']", async () => {
      RegistrationPolicyStub.avg.resolves(42);
      const result = await getRegistrationPolicyCountByQuery(query, [
        "avg(score)",
      ]);
      expect(result).to.equal(42);
    });

    it("should return single min result if stats is ['min(height)']", async () => {
      RegistrationPolicyStub.min.resolves(1);
      const result = await getRegistrationPolicyCountByQuery(query, [
        "min(height)",
      ]);
      expect(result).to.equal(1);
    });

    it("should return single max result if stats is ['max(weight)']", async () => {
      RegistrationPolicyStub.max.resolves(99);
      const result = await getRegistrationPolicyCountByQuery(query, [
        "max(weight)",
      ]);
      expect(result).to.equal(99);
    });

    it("should return object for multiple stats", async () => {
      RegistrationPolicyStub.count.resolves(5);
      RegistrationPolicyStub.sum.resolves(150);
      RegistrationPolicyStub.avg.resolves(75);

      const result = await getRegistrationPolicyCountByQuery(query, [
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
      RegistrationPolicyStub.count.resolves(7);
      const result = await getRegistrationPolicyCountByQuery(query, []);
      expect(result).to.equal(7);
    });

    it("should fallback to count if stats has no valid entry", async () => {
      RegistrationPolicyStub.count.resolves(99);
      const result = await getRegistrationPolicyCountByQuery(query, [
        "unknown()",
      ]);
      expect(result).to.equal(99);
    });

    it("should wrap error in HttpServerError if count fails", async () => {
      RegistrationPolicyStub.count.rejects(new Error("count failed"));
      try {
        await getRegistrationPolicyCountByQuery(query, ["count"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyStatsByQuery",
        );
        expect(err.details.message).to.equal("count failed");
      }
    });

    it("should wrap error in HttpServerError if sum fails", async () => {
      RegistrationPolicyStub.sum.rejects(new Error("sum failed"));
      try {
        await getRegistrationPolicyCountByQuery(query, ["sum(price)"]);
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("sum failed");
      }
    });
  });
});
