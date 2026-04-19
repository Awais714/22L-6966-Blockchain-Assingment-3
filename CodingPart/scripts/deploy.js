const { ethers } = require("hardhat");

async function main() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Awais Supply Chain DApp — Deployment Script  ");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const [deployer] = await ethers.getSigners();
  console.log("\n📋 Deployer address:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Deployer balance:", ethers.formatEther(balance), "MATIC");

  if (balance === 0n) {
    console.warn("⚠️  Warning: Deployer balance is 0. Get test MATIC from https://faucet.polygon.technology/");
  }

  console.log("\n🚀 Deploying awais_supplychain contract...");
  const AwaisSupplyChain = await ethers.getContractFactory("awais_supplychain");
  const contract = await AwaisSupplyChain.deploy();

  console.log("⏳ Waiting for deployment confirmation...");
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("\n✅ Contract deployed successfully!");
  console.log("📍 Contract address:", contractAddress);
  console.log("🔗 Transaction hash:", contract.deploymentTransaction().hash);

  // Network info
  const network = await ethers.provider.getNetwork();
  console.log("🌐 Network:", network.name, "| Chain ID:", network.chainId.toString());

  if (network.chainId === 80002n) {
    console.log("\n🔍 View on Polygonscan:");
    console.log(`   https://amoy.polygonscan.com/address/${contractAddress}`);
  } else if (network.chainId === 80001n) {
    console.log("\n🔍 View on Polygonscan:");
    console.log(`   https://mumbai.polygonscan.com/address/${contractAddress}`);
  }

  // Save deployment info
  const deploymentInfo = {
    network:         network.name,
    chainId:         network.chainId.toString(),
    contractAddress: contractAddress,
    deployer:        deployer.address,
    txHash:          contract.deploymentTransaction().hash,
    deployedAt:      new Date().toISOString(),
  };

  const fs = require("fs");
  fs.writeFileSync(
    "./deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n💾 Deployment info saved to deployment.json");

  // Update frontend config
  const frontendConfig = {
    CONTRACT_ADDRESS: contractAddress,
    CHAIN_ID:         network.chainId.toString(),
    NETWORK_NAME:     network.chainId === 80002n ? "Polygon Amoy" : network.name,
    RPC_URL:          network.chainId === 80002n
      ? "https://rpc-amoy.polygon.technology/"
      : "https://rpc-mumbai.maticvigil.com",
    BLOCK_EXPLORER:   network.chainId === 80002n
      ? "https://amoy.polygonscan.com"
      : "https://mumbai.polygonscan.com",
    DEPLOYED_AT:      new Date().toISOString(),
  };

  fs.writeFileSync(
    "./frontend/src/config/deployment.json",
    JSON.stringify(frontendConfig, null, 2)
  );
  console.log("💾 Frontend config updated at frontend/src/config/deployment.json");

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  ✅ Deployment Complete — By Awais             ");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
