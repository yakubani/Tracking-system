const { ethers, network, run } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error("No account configured. Set PRIVATE_KEY in your .env file.");
  }

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Network:  ${network.name}`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance:  ${ethers.formatEther(balance)} (native test token)`);

  if (balance === 0n) {
    throw new Error("Deployer has 0 balance. Get free test tokens from a faucet first.");
  }

  const Tracker = await ethers.getContractFactory("DonationTracker");
  const tracker = await Tracker.deploy();
  await tracker.waitForDeployment();
  const address = await tracker.getAddress();
  console.log(`\nDonationTracker deployed to: ${address}`);

  // Save the address so demo.js (and your report) can reuse it.
  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${network.name}.json`);
  fs.writeFileSync(
    file,
    JSON.stringify(
      {
        network: network.name,
        address,
        deployer: deployer.address,
        deployedAt: new Date().toISOString(),
        txHash: tracker.deploymentTransaction()?.hash ?? null,
      },
      null,
      2
    )
  );
  console.log(`Saved to ${file}`);

  // Optional: verify source code on the block explorer so people can read it.
  const isLocal = ["hardhat", "localhost"].includes(network.name);
  if (!isLocal && process.env.ETHERSCAN_API_KEY) {
    console.log("\nWaiting for confirmations before verifying...");
    await tracker.deploymentTransaction().wait(5);
    try {
      await run("verify:verify", { address, constructorArguments: [] });
      console.log("Source code verified on the block explorer.");
    } catch (err) {
      console.log(`Verification skipped/failed (not critical): ${err.message}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
