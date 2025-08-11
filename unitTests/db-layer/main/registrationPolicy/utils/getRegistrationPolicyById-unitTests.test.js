const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getRegistrationPolicyById module", () => {
  let sandbox;
  let getRegistrationPolicyById;
  let RegistrationPolicyStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test RegistrationPolicy" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      findOne: sandbox.stub().resolves({
        getData: () => fakeData,
      }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
    };

    getRegistrationPolicyById = proxyquire(
      "../../../../../src/db-layer/main/RegistrationPolicy/utils/getRegistrationPolicyById",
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

  describe("getRegistrationPolicyById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getRegistrationPolicyById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(RegistrationPolicyStub.findOne);
      sinon.assert.calledWith(
        RegistrationPolicyStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getRegistrationPolicyById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(RegistrationPolicyStub.findAll);
      sinon.assert.calledWithMatch(RegistrationPolicyStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      RegistrationPolicyStub.findOne.resolves(null);
      const result = await getRegistrationPolicyById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      RegistrationPolicyStub.findAll.resolves([]);
      const result = await getRegistrationPolicyById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      RegistrationPolicyStub.findOne.rejects(new Error("DB failure"));
      try {
        await getRegistrationPolicyById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      RegistrationPolicyStub.findAll.rejects(new Error("array failure"));
      try {
        await getRegistrationPolicyById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingRegistrationPolicyById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      RegistrationPolicyStub.findOne.resolves({ getData: () => undefined });
      const result = await getRegistrationPolicyById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      RegistrationPolicyStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getRegistrationPolicyById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
