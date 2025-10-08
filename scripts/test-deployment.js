const { ethers } = require("hardhat");

async function main() {
  console.log("Testing deployed contracts...");
  
  const [owner, user1] = await ethers.getSigners();
  

  const POLICY_ADDRESS = "YOUR_POLICY_CONTRACT_ADDRESS";
  const TREASURY_ADDRESS = "YOUR_TREASURY_CONTRACT_ADDRESS";
  const ORACLE_ADDRESS = "YOUR_ORACLE_CONTRACT_ADDRESS";

  // Get contract instances
  const Policy = await ethers.getContractFactory("Policy");
  const policy = Policy.attach(POLICY_ADDRESS);
  
  const Treasury = await ethers.getContractFactory("Treasury");
  const treasury = Treasury.attach(TREASURY_ADDRESS);
  
  const MockOracle = await ethers.getContractFactory("MockOracle");
  const mockOracle = MockOracle.attach(ORACLE_ADDRESS);

  console.log("\n=== Testing Policy Contract ===");
  
  
  const premium = ethers.utils.parseEther("0.1");
  const coverage = ethers.utils.parseEther("1.0");
  const duration = 30 * 24 * 60 * 60; // 30 days
  
  console.log("Buying policy...");
  const tx = await policy.connect(user1).buyPolicy(coverage, duration, "Weather Insurance", {
    value: premium
  });
  await tx.wait();
  
  const policyId = 1;
  const policyData = await policy.getPolicy(policyId);
  console.log("Policy created:", {
    id: policyData.id.toString(),
    policyholder: policyData.policyholder,
    premium: ethers.utils.formatEther(policyData.premium),
    coverage: ethers.utils.formatEther(policyData.coverageAmount)
  });

  console.log("\n=== Testing Treasury Contract ===");
  

  const depositAmount = ethers.utils.parseEther("0.5");
  console.log("Making treasury deposit...");
  const depositTx = await treasury.connect(user1).deposit({ value: depositAmount });
  await depositTx.wait();
  
  const balance = await treasury.getBalance(user1.address);
  console.log("User treasury balance:", ethers.utils.formatEther(balance));

  console.log("\n=== Testing Oracle Integration ===");
  
  
  console.log("Adding trigger condition...");
  const triggerTx = await mockOracle.addTriggerCondition(
    policyId,
    policy.address,
    "temperature",
    -10 
  );
  await triggerTx.wait();
  
  
  console.log("Simulating weather event...");
  const weatherTx = await mockOracle.simulateWeatherEvent(-15);
  await weatherTx.wait();
  

  const updatedPolicy = await policy.getPolicy(policyId);
  console.log("Policy triggered:", updatedPolicy.isTriggered);

  console.log("\n=== Test Complete ===");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });