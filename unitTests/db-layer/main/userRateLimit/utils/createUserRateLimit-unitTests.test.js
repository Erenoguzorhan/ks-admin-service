const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createUserRateLimit module", () => {
  let sandbox;
  let createUserRateLimit;
  let UserRateLimitStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    userId: "userId_val",
    rateLimitPerMinute: "rateLimitPerMinute_val",
    rateLimitPerHour: "rateLimitPerHour_val",
    rateLimitPerDay: "rateLimitPerDay_val",
    enforceCustomRateLimits: "enforceCustomRateLimits_val",
  };
  const mockCreatedUserRateLimit = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      create: sandbox.stub().resolves(mockCreatedUserRateLimit),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createUserRateLimit = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/createUserRateLimit",
      {
        models: { UserRateLimit: UserRateLimitStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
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
          newUUID: newUUIDStub,
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  const getValidInput = (overrides = {}) => ({
    ...baseValidInput,
    ...overrides,
  });

  describe("createUserRateLimit", () => {
    it("should create UserRateLimit and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createUserRateLimit(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(UserRateLimitStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if UserRateLimit.create fails", async () => {
      UserRateLimitStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createUserRateLimit(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal("errMsg_dbErrorWhenCreatingUserRateLimit");
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createUserRateLimit(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createUserRateLimit(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        UserRateLimitStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createUserRateLimit(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createUserRateLimit(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        UserRateLimitStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["userId"];
      try {
        await createUserRateLimit(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "userId" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with userRateLimit data", async () => {
      const input = getValidInput();
      await createUserRateLimit(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createUserRateLimit(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal("errMsg_dbErrorWhenCreatingUserRateLimit");
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
