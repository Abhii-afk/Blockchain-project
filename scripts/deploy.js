const { ethers } = require("hardhat");

async function main() {
  console.log("Starting deployment...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Deploy Policy contract
  console.log("\nDeploying Policy contract...");
  const Policy = await ethers.getContractFactory("Policy");
  const policy = await Policy.deploy();
  await policy.waitForDeployment();
  const policyAddress = await policy.getAddress();
  console.log("Policy contract deployed to:", policyAddress);

  // Deploy Treasury contract
  console.log("\nDeploying Treasury contract...");
  const Treasury = await ethers.getContractFactory("Treasury");
  const treasury = await Treasury.deploy();
  await treasury.waitForDeployment();
  const treasuryAddress = await treasury.getAddress();
  console.log("Treasury contract deployed to:", treasuryAddress);

  // Deploy MockOracle contract
  console.log("\nDeploying MockOracle contract...");
  const MockOracle = await ethers.getContractFactory("MockOracle");
  const mockOracle = await MockOracle.deploy();
  await mockOracle.waitForDeployment();
  const mockOracleAddress = await mockOracle.getAddress();
  console.log("MockOracle contract deployed to:", mockOracleAddress);

  // Save deployment addresses
  const deploymentInfo = {
    network: "localhost",
    policy: policyAddress,
    treasury: treasuryAddress,
    mockOracle: mockOracleAddress,
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };

  console.log("\n=== Deployment Summary ===");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  // Basic verification
  console.log("\n=== Basic Verification ===");
  console.log("Policy contract owner:", await policy.owner());
  console.log("Treasury contract owner:", await treasury.owner());
  console.log("MockOracle contract owner:", await mockOracle.owner());

  console.log("\n🎉 DEPLOYMENT COMPLETE!");
  console.log("📋 Copy these addresses to your frontend:");
  console.log(`POLICY: "${policyAddress}"`);
  console.log(`TREASURY: "${treasuryAddress}"`);
  console.log(`ORACLE: "${mockOracleAddress}"`);

  return deploymentInfo;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });