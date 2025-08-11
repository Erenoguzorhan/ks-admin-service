const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createRegistrationPolicy module", () => {
  let sandbox;
  let createRegistrationPolicy;
  let RegistrationPolicyStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    mode: "mode_val",
    setByUserId: "setByUserId_val",
    updatedAtPolicy: "updatedAtPolicy_val",
  };
  const mockCreatedRegistrationPolicy = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      create: sandbox.stub().resolves(mockCreatedRegistrationPolicy),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createRegistrationPolicy = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/createRegistrationPolicy",
      {
        models: { RegistrationPolicy: RegistrationPolicyStub },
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

  describe("createRegistrationPolicy", () => {
    it("should create RegistrationPolicy and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createRegistrationPolicy(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(RegistrationPolicyStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if RegistrationPolicy.create fails", async () => {
      RegistrationPolicyStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createRegistrationPolicy(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingRegistrationPolicy",
        );
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createRegistrationPolicy(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createRegistrationPolicy(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        RegistrationPolicyStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createRegistrationPolicy(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createRegistrationPolicy(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        RegistrationPolicyStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["mode"];
      try {
        await createRegistrationPolicy(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "mode" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with registrationPolicy data", async () => {
      const input = getValidInput();
      await createRegistrationPolicy(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createRegistrationPolicy(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingRegistrationPolicy",
        );
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
