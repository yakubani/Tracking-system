const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

// Creates a sample campaign and a few donations on an already-deployed contract,
// so you have real transactions to show on the block explorer in your presentation.
async function main() {
  const file = path.join(__dirname, "..", "deployments", `${network.name}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`No deployment found for "${network.name}". Run the deploy script first.`);
  }
  const { address } = JSON.parse(fs.readFileSync(file, "utf8"));

  const [signer] = await ethers.getSigners();
  const tracker = await ethers.getContractAt("DonationTracker", address, signer);
  console.log(`Using DonationTracker at ${address} on ${network.name}`);

  // 1. Create a campaign (keep-what-you-raise, 1 day, goal 0.01).
  const latest = await ethers.provider.getBlock("latest");
  const deadline = latest.timestamp + 24 * 60 * 60;
  const goal = ethers.parseEther("0.01");

  let tx = await tracker.createCampaign("School Library Fund", signer.address, goal, deadline, false);
  await tx.wait();
  const id = (await tracker.campaignCount()) - 1n;
  console.log(`\nCampaign #${id} created. Tx: ${tx.hash}`);

  // 2. Make two small donations.
  for (const amount of ["0.001", "0.002"]) {
    tx = await tracker.donate(id, { value: ethers.parseEther(amount) });
    await tx.wait();
    console.log(`Donated ${amount} to campaign #${id}. Tx: ${tx.hash}`);
  }

  // 3. Read the public record back.
  const c = await tracker.getCampaign(id);
  const donations = await tracker.getDonations(id, 0, 50);
  console.log(`\n--- Public record for "${c.name}" ---`);
  console.log(`Goal:          ${ethers.formatEther(c.goal)}`);
  console.log(`Total raised:  ${ethers.formatEther(c.totalRaised)}`);
  console.log(`Still in contract: ${ethers.formatEther(await tracker.balanceOfCampaign(id))}`);
  donations.forEach((d, i) => {
    const when = new Date(Number(d.timestamp) * 1000).toISOString();
    console.log(`  #${i}: ${d.donor} gave ${ethers.formatEther(d.amount)} at ${when}`);
  });

  console.log("\nPaste the contract address into Basescan/Polygonscan (testnet) to show the events.");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
