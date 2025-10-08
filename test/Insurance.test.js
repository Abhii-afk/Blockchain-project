const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Insurance Contracts", function () {
  let policy, treasury, mockOracle;
  let owner, user1, user2, custodian;

  beforeEach(async function () {
    [owner, user1, user2, custodian] = await ethers.getSigners();

    // Deploy contracts
    const Policy = await ethers.getContractFactory("Policy");
    policy = await Policy.deploy();
    await policy.deployed();

    const Treasury = await ethers.getContractFactory("Treasury");
    treasury = await Treasury.deploy();
    await treasury.deployed();

    const MockOracle = await ethers.getContractFactory("MockOracle");
    mockOracle = await MockOracle.deploy();
    await mockOracle.deployed();

    // Add custodian
    await policy.addCustodian(custodian.address);
  });

  describe("Policy Contract", function () {
    it("Should allow users to buy policies", async function () {
      const premium = ethers.utils.parseEther("0.1");
      const coverage = ethers.utils.parseEther("1.0");
      const duration = 30 * 24 * 60 * 60; // 30 days

      await expect(
        policy.connect(user1).buyPolicy(coverage, duration, "Weather Insurance", {
          value: premium
        })
      ).to.emit(policy, "PolicyPurchased");

      const policyData = await policy.getPolicy(1);
      expect(policyData.policyholder).to.equal(user1.address);
      expect(policyData.premium).to.equal(premium);
      expect(policyData.coverageAmount).to.equal(coverage);
    });

    it("Should allow owner/custodian to trigger policies", async function () {
      const premium = ethers.utils.parseEther("0.1");
      const coverage = ethers.utils.parseEther("1.0");
      const duration = 30 * 24 * 60 * 60;

      await policy.connect(user1).buyPolicy(coverage, duration, "Weather Insurance", {
        value: premium
      });

      await expect(policy.connect(custodian).triggerPolicy(1))
        .to.emit(policy, "PolicyTriggered");

      const policyData = await policy.getPolicy(1);
      expect(policyData.isTriggered).to.be.true;
    });

    it("Should execute payouts for triggered policies", async function () {
      const premium = ethers.utils.parseEther("0.1");
      const coverage = ethers.utils.parseEther("0.05"); // Less than premium for testing
      const duration = 30 * 24 * 60 * 60;

      await policy.connect(user1).buyPolicy(coverage, duration, "Weather Insurance", {
        value: premium
      });

      await policy.connect(owner).triggerPolicy(1);

      const initialBalance = await user1.getBalance();
      await expect(policy.connect(owner).executePayout(1))
        .to.emit(policy, "PayoutExecuted");

      const finalBalance = await user1.getBalance();
      expect(finalBalance.sub(initialBalance)).to.equal(coverage);
    });
  });

  describe("Treasury Contract", function () {
    it("Should allow deposits and withdrawals", async function () {
      const depositAmount = ethers.utils.parseEther("1.0");

      await expect(
        treasury.connect(user1).deposit({ value: depositAmount })
      ).to.emit(treasury, "Deposit");

      const balance = await treasury.getBalance(user1.address);
      expect(balance).to.equal(depositAmount);

      const withdrawAmount = ethers.utils.parseEther("0.5");
      await expect(
        treasury.connect(user1).withdraw(withdrawAmount)
      ).to.emit(treasury, "Withdrawal");

      const newBalance = await treasury.getBalance(user1.address);
      expect(newBalance).to.equal(depositAmount.sub(withdrawAmount));
    });

    it("Should handle emergency mode", async function () {
      const depositAmount = ethers.utils.parseEther("1.0");
      await treasury.connect(user1).deposit({ value: depositAmount });

      await treasury.connect(owner).toggleEmergencyMode();
      expect(await treasury.emergencyMode()).to.be.true;

      await expect(
        treasury.connect(user1).deposit({ value: depositAmount })
      ).to.be.revertedWith("Contract is in emergency mode");

      await expect(
        treasury.connect(user1).emergencyWithdraw()
      ).to.emit(treasury, "EmergencyWithdrawal");
    });
  });

  describe("MockOracle Contract", function () {
    it("Should add trigger conditions and simulate events", async function () {
      await expect(
        mockOracle.addTriggerCondition(1, policy.address, "temperature", -10)
      ).to.emit(mockOracle, "ConditionAdded");

      const condition = await mockOracle.getCondition(1);
      expect(condition.policyId).to.equal(1);
      expect(condition.triggerValue).to.equal(-10);
    });

    it("Should update mock data", async function () {
      await expect(
        mockOracle.simulateWeatherEvent(-15)
      ).to.emit(mockOracle, "MockDataUpdated");

      const temperature = await mockOracle.getMockData("temperature");
      expect(temperature).to.equal(-15);
    });
  });

  describe("Integration Tests", function () {
    it("Should trigger policy through oracle", async function () {
      // Buy policy
      const premium = ethers.utils.parseEther("0.1");
      const coverage = ethers.utils.parseEther("0.05");
      const duration = 30 * 24 * 60 * 60;

      await policy.connect(user1).buyPolicy(coverage, duration, "Weather Insurance", {
        value: premium
      });

      // Add oracle condition
      await mockOracle.addTriggerCondition(1, policy.address, "temperature", -10);

      // Simulate weather event that should trigger
      await mockOracle.simulateWeatherEvent(-15);

      // Check policy was triggered
      const policyData = await policy.getPolicy(1);
      expect(policyData.isTriggered).to.be.true;
    });
  });
});