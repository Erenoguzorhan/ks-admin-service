const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getRegistrationPolicyByQuery module", () => {
  let sandbox;
  let getRegistrationPolicyByQuery;
  let RegistrationPolicyStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test RegistrationPolicy",
    getData: () => ({ id: fakeId, name: "Test RegistrationPolicy" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getRegistrationPolicyByQuery = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/getRegistrationPolicyByQuery",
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
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getRegistrationPolicyByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getRegistrationPolicyByQuery({ id: fakeId });

      expect(result).to.deep.equal({
        id: fakeId,
        name: "Test RegistrationPolicy",
      });
      sinon.assert.calledOnce(RegistrationPolicyStub.findOne);
      sinon.assert.calledWith(RegistrationPolicyStub.findOne, {
        where: {
          id: fakeId,
        },
      });
    });

    it("should return null if no record is found", async () => {
      RegistrationPolicyStub.findOne.resolves(null);

      const result = await getRegistrationPolicyByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(RegistrationPolicyStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getRegistrationPolicyByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getRegistrationPolicyByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      RegistrationPolicyStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getRegistrationPolicyByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      RegistrationPolicyStub.findOne.resolves({ getData: () => undefined });

      const result = await getRegistrationPolicyByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
