const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getRegistrationPolicyListByQuery module", () => {
  let sandbox;
  let getRegistrationPolicyListByQuery;
  let RegistrationPolicyStub;

  const fakeList = [
    { getData: () => ({ id: "1", name: "Item 1" }) },
    { getData: () => ({ id: "2", name: "Item 2" }) },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      findAll: sandbox.stub().resolves(fakeList),
    };

    getRegistrationPolicyListByQuery = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/getRegistrationPolicyListByQuery",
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

  describe("getRegistrationPolicyListByQuery", () => {
    it("should return list of getData() results if query is valid", async () => {
      const result = await getRegistrationPolicyListByQuery({ isActive: true });

      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);

      sinon.assert.calledOnce(RegistrationPolicyStub.findAll);
      sinon.assert.calledWithMatch(RegistrationPolicyStub.findAll, {
        where: { isActive: true },
      });
    });

    it("should return [] if findAll returns null", async () => {
      RegistrationPolicyStub.findAll.resolves(null);

      const result = await getRegistrationPolicyListByQuery({ active: false });
      expect(result).to.deep.equal([]);
    });

    it("should return [] if findAll returns empty array", async () => {
      RegistrationPolicyStub.findAll.resolves([]);

      const result = await getRegistrationPolicyListByQuery({
        clientId: "xyz",
      });
      expect(result).to.deep.equal([]);
    });

    it("should return list of undefineds if getData() returns undefined", async () => {
      RegistrationPolicyStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);

      const result = await getRegistrationPolicyListByQuery({ active: true });
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getRegistrationPolicyListByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getRegistrationPolicyListByQuery("not-an-object");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw HttpServerError if findAll fails", async () => {
      RegistrationPolicyStub.findAll.rejects(new Error("findAll failed"));

      try {
        await getRegistrationPolicyListByQuery({ some: "query" });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyListByQuery",
        );
        expect(err.details.message).to.equal("findAll failed");
      }
    });
  });
});
