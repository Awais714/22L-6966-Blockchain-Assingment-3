const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("awais_supplychain", function () {
  let contract;
  let owner, distributor, retailer, customer, stranger;

  // Role enum mapping
  const Role = { None: 0, Manufacturer: 1, Distributor: 2, Retailer: 3, Customer: 4 };
  const Status = { Manufactured: 0, InTransit: 1, AtDistributor: 2, AtRetailer: 3, Delivered: 4 };

  beforeEach(async function () {
    [owner, distributor, retailer, customer, stranger] = await ethers.getSigners();

    const Factory = await ethers.getContractFactory("awais_supplychain");
    contract = await Factory.deploy();
    await contract.waitForDeployment();

    // Register participants
    await contract.registerParticipant(distributor.address, Role.Distributor, "Test Distributor");
    await contract.registerParticipant(retailer.address,    Role.Retailer,    "Test Retailer");
    await contract.registerParticipant(customer.address,    Role.Customer,    "Test Customer");
  });

  // ─── Deployment ───────────────────────────────────────────────────────────
  describe("Deployment", function () {
    it("should set the correct owner", async function () {
      expect(await contract.owner()).to.equal(owner.address);
    });

    it("should register deployer as Manufacturer", async function () {
      const info = await contract.connect(owner).getMyInfo();
      expect(info.role).to.equal(Role.Manufacturer);
    });

    it("should start with zero products", async function () {
      expect(await contract.getTotalProducts()).to.equal(0);
    });
  });

  // ─── Participant Registration ─────────────────────────────────────────────
  describe("Participant Registration", function () {
    it("admin can register participants", async function () {
      const info = await contract.participants(distributor.address);
      expect(info.role).to.equal(Role.Distributor);
      expect(info.active).to.be.true;
    });

    it("non-admin cannot register participants", async function () {
      await expect(
        contract.connect(stranger).registerParticipant(stranger.address, Role.Retailer, "Stranger")
      ).to.be.revertedWith("Only admin");
    });

    it("cannot register same address twice", async function () {
      await expect(
        contract.registerParticipant(distributor.address, Role.Distributor, "Dup")
      ).to.be.revertedWith("Already registered");
    });
  });

  // ─── Product Registration ─────────────────────────────────────────────────
  describe("Product Registration", function () {
    it("manufacturer can register a product", async function () {
      const tx = await contract.connect(owner).registerProduct("Widget A", "A great widget");
      await tx.wait();

      expect(await contract.getTotalProducts()).to.equal(1);

      const product = await contract.getProduct(1);
      expect(product.name).to.equal("Widget A");
      expect(product.status).to.equal(Status.Manufactured);
      expect(product.currentOwner).to.equal(owner.address);
    });

    it("non-manufacturer cannot register product", async function () {
      await expect(
        contract.connect(distributor).registerProduct("X", "Y")
      ).to.be.revertedWith("Unauthorized role");
    });

    it("emits ProductRegistered event", async function () {
      await expect(contract.connect(owner).registerProduct("Widget B", "Desc"))
        .to.emit(contract, "ProductRegistered")
        .withArgs(1, "Widget B", owner.address);
    });
  });

  // ─── Full Supply Chain Flow ────────────────────────────────────────────────
  describe("Full Supply Chain Flow", function () {
    beforeEach(async function () {
      await contract.connect(owner).registerProduct("Product X", "Test product");
    });

    it("manufacturer transfers to distributor", async function () {
      await contract.connect(owner).transferToDistributor(1, distributor.address);
      const product = await contract.getProduct(1);
      expect(product.currentOwner).to.equal(distributor.address);
      expect(product.status).to.equal(Status.InTransit);
    });

    it("distributor receives product", async function () {
      await contract.connect(owner).transferToDistributor(1, distributor.address);
      await contract.connect(distributor).receiveAsDistributor(1);
      const product = await contract.getProduct(1);
      expect(product.status).to.equal(Status.AtDistributor);
    });

    it("distributor transfers to retailer", async function () {
      await contract.connect(owner).transferToDistributor(1, distributor.address);
      await contract.connect(distributor).receiveAsDistributor(1);
      await contract.connect(distributor).transferToRetailer(1, retailer.address);
      const product = await contract.getProduct(1);
      expect(product.currentOwner).to.equal(retailer.address);
      expect(product.status).to.equal(Status.InTransit);
    });

    it("retailer receives and sells to customer", async function () {
      await contract.connect(owner).transferToDistributor(1, distributor.address);
      await contract.connect(distributor).receiveAsDistributor(1);
      await contract.connect(distributor).transferToRetailer(1, retailer.address);
      await contract.connect(retailer).receiveAsRetailer(1);
      await contract.connect(retailer).sellToCustomer(1, customer.address);

      const product = await contract.getProduct(1);
      expect(product.currentOwner).to.equal(customer.address);
      expect(product.status).to.equal(Status.Delivered);
    });

    it("tracks full history with 5 entries", async function () {
      await contract.connect(owner).transferToDistributor(1, distributor.address);
      await contract.connect(distributor).receiveAsDistributor(1);
      await contract.connect(distributor).transferToRetailer(1, retailer.address);
      await contract.connect(retailer).receiveAsRetailer(1);
      await contract.connect(retailer).sellToCustomer(1, customer.address);

      const history = await contract.getProductHistory(1);
      expect(history.length).to.equal(5);
    });

    it("non-owner cannot transfer product", async function () {
      await expect(
        contract.connect(distributor).transferToRetailer(1, retailer.address)
      ).to.be.revertedWith("Not the current owner");
    });
  });
});
