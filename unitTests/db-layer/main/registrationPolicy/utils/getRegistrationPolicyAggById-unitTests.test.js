const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getRegistrationPolicyAggById module", () => {
  let sandbox;
  let getRegistrationPolicyAggById;
  let RegistrationPolicyStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test RegistrationPolicy" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      findOne: sandbox.stub().resolves({ getData: () => fakeData }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
      getCqrsJoins: sandbox.stub().resolves(),
    };

    getRegistrationPolicyAggById = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/getRegistrationPolicyAggById",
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
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getRegistrationPolicyAggById", () => {
    it("should return getData() with includes for single ID", async () => {
      const result = await getRegistrationPolicyAggById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(RegistrationPolicyStub.findOne);
      sinon.assert.calledOnce(RegistrationPolicyStub.getCqrsJoins);
    });

    it("should return mapped getData() for array of IDs", async () => {
      const result = await getRegistrationPolicyAggById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(RegistrationPolicyStub.findAll);
      sinon.assert.calledOnce(RegistrationPolicyStub.getCqrsJoins);
    });

    it("should return null if not found for single ID", async () => {
      RegistrationPolicyStub.findOne.resolves(null);
      const result = await getRegistrationPolicyAggById(fakeId);
      expect(result).to.equal(null);
    });

    it("should return empty array if input is array but no results", async () => {
      RegistrationPolicyStub.findAll.resolves([]);
      const result = await getRegistrationPolicyAggById(["nope"]);
      expect(result).to.deep.equal([]);
    });

    it("should return undefined if getData returns undefined in array items", async () => {
      RegistrationPolicyStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getRegistrationPolicyAggById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should return undefined if getData returns undefined in single ID", async () => {
      RegistrationPolicyStub.findOne.resolves({ getData: () => undefined });
      const result = await getRegistrationPolicyAggById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError on unexpected error (findOne)", async () => {
      RegistrationPolicyStub.findOne.rejects(new Error("fail"));
      try {
        await getRegistrationPolicyAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyAggById",
        );
        expect(err.details.message).to.equal("fail");
      }
    });

    it("should throw HttpServerError on unexpected error (findAll)", async () => {
      RegistrationPolicyStub.findAll.rejects(new Error("all fail"));
      try {
        await getRegistrationPolicyAggById(["1"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyAggById",
        );
        expect(err.details.message).to.equal("all fail");
      }
    });

    it("should throw HttpServerError if getCqrsJoins fails", async () => {
      RegistrationPolicyStub.getCqrsJoins.rejects(new Error("joins fail"));
      try {
        await getRegistrationPolicyAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyAggById",
        );
        expect(err.details.message).to.equal("joins fail");
      }
    });
  });
});
