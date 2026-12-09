const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture, time } = require("@nomicfoundation/hardhat-network-helpers");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");

const ONE = ethers.parseEther("1");
const GOAL = ethers.parseEther("5");
const WEEK = 7 * 24 * 60 * 60;

async function deployFixture() {
  const [owner, creator, beneficiary, donor1, donor2, stranger] = await ethers.getSigners();
  const Tracker = await ethers.getContractFactory("DonationTracker");
  const tracker = await Tracker.deploy();
  await tracker.waitForDeployment();
  return { tracker, owner, creator, beneficiary, donor1, donor2, stranger };
}

// Creates campaign #0 (fresh fixture each test) and returns its deadline.
async function newCampaign(tracker, creator, beneficiary, opts = {}) {
  const { goal = GOAL, allOrNothing = false, name = "Clean Water" } = opts;
  const deadline = (await time.latest()) + WEEK;
  await tracker
    .connect(creator)
    .createCampaign(name, beneficiary.address, goal, deadline, allOrNothing);
  return deadline;
}

describe("DonationTracker", function () {
  describe("deployment", function () {
    it("sets the deployer as owner and starts with no campaigns", async function () {
      const { tracker, owner } = await loadFixture(deployFixture);
      expect(await tracker.owner()).to.equal(owner.address);
      expect(await tracker.campaignCount()).to.equal(0);
    });

    it("rejects plain ETH transfers (money must come through donate)", async function () {
      const { tracker, stranger } = await loadFixture(deployFixture);
      await expect(
        stranger.sendTransaction({ to: await tracker.getAddress(), value: 1 })
      ).to.be.reverted;
    });
  });

  describe("createCampaign", function () {
    it("creates a campaign and emits CampaignCreated", async function () {
      const { tracker, creator, beneficiary } = await loadFixture(deployFixture);
      const deadline = (await time.latest()) + WEEK;

      await expect(
        tracker.connect(creator).createCampaign("Clean Water", beneficiary.address, GOAL, deadline, false)
      )
        .to.emit(tracker, "CampaignCreated")
        .withArgs(0, "Clean Water", beneficiary.address, GOAL, deadline, false);

      const c = await tracker.getCampaign(0);
      expect(c.name).to.equal("Clean Water");
      expect(c.creator).to.equal(creator.address);
      expect(c.beneficiary).to.equal(beneficiary.address);
      expect(c.goal).to.equal(GOAL);
      expect(c.active).to.equal(true);
      expect(await tracker.campaignCount()).to.equal(1);
    });

    it("rejects invalid input", async function () {
      const { tracker, creator, beneficiary } = await loadFixture(deployFixture);
      const future = (await time.latest()) + WEEK;
      const past = (await time.latest()) - 1;
      const longName = "x".repeat(101);

      const create = (name, ben, goal, deadline) =>
        tracker.connect(creator).createCampaign(name, ben, goal, deadline, false);

      await expect(create("", beneficiary.address, GOAL, future)).to.be.revertedWithCustomError(tracker, "InvalidInput");
      await expect(create(longName, beneficiary.address, GOAL, future)).to.be.revertedWithCustomError(tracker, "InvalidInput");
      await expect(create("Ok", ethers.ZeroAddress, GOAL, future)).to.be.revertedWithCustomError(tracker, "InvalidInput");
      await expect(create("Ok", beneficiary.address, 0, future)).to.be.revertedWithCustomError(tracker, "InvalidInput");
      await expect(create("Ok", beneficiary.address, GOAL, past)).to.be.revertedWithCustomError(tracker, "InvalidInput");
    });
  });

  describe("donate", function () {
    it("records the donation and emits DonationReceived", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);

      await expect(tracker.connect(donor1).donate(0, { value: ONE }))
        .to.emit(tracker, "DonationReceived")
        .withArgs(0, donor1.address, ONE, anyValue);

      const c = await tracker.getCampaign(0);
      expect(c.totalRaised).to.equal(ONE);
      expect(await tracker.donorTotals(0, donor1.address)).to.equal(ONE);
      expect(await tracker.donationCount(0)).to.equal(1);

      const d = await tracker.getDonation(0, 0);
      expect(d.donor).to.equal(donor1.address);
      expect(d.amount).to.equal(ONE);
    });

    it("accumulates multiple donations from the same donor", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(donor1).donate(0, { value: ONE });
      await tracker.connect(donor1).donate(0, { value: ONE });
      expect(await tracker.donorTotals(0, donor1.address)).to.equal(ONE * 2n);
      expect(await tracker.donationCount(0)).to.equal(2);
    });

    it("rejects zero-value donations", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await expect(tracker.connect(donor1).donate(0, { value: 0 })).to.be.revertedWithCustomError(tracker, "ZeroAmount");
    });

    it("rejects donations to a campaign that does not exist", async function () {
      const { tracker, donor1 } = await loadFixture(deployFixture);
      await expect(tracker.connect(donor1).donate(99, { value: ONE })).to.be.revertedWithCustomError(tracker, "InvalidCampaign");
    });

    it("rejects donations after the deadline", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await time.increase(WEEK + 1);
      await expect(tracker.connect(donor1).donate(0, { value: ONE })).to.be.revertedWithCustomError(tracker, "CampaignNotAccepting");
    });

    it("rejects donations after the creator closes the campaign", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(creator).closeCampaign(0);
      await expect(tracker.connect(donor1).donate(0, { value: ONE })).to.be.revertedWithCustomError(tracker, "CampaignNotAccepting");
    });
  });

  describe("withdraw (keep-what-you-raise)", function () {
    it("lets the beneficiary withdraw and emits FundsWithdrawn", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(donor1).donate(0, { value: ONE });

      await expect(tracker.connect(beneficiary).withdraw(0))
        .to.emit(tracker, "FundsWithdrawn")
        .withArgs(0, beneficiary.address, ONE);

      expect(await tracker.balanceOfCampaign(0)).to.equal(0);
    });

    it("moves the right amount of ETH", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(donor1).donate(0, { value: ONE });

      await expect(tracker.connect(beneficiary).withdraw(0)).to.changeEtherBalances(
        [tracker, beneficiary],
        [-ONE, ONE]
      );
    });

    it("blocks anyone except the beneficiary (even the creator and owner)", async function () {
      const { tracker, owner, creator, beneficiary, donor1, stranger } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(donor1).donate(0, { value: ONE });

      for (const who of [stranger, creator, owner, donor1]) {
        await expect(tracker.connect(who).withdraw(0)).to.be.revertedWithCustomError(tracker, "NotAuthorized");
      }
    });

    it("reverts when there is nothing to withdraw", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await expect(tracker.connect(beneficiary).withdraw(0)).to.be.revertedWithCustomError(tracker, "NothingToWithdraw");

      await tracker.connect(donor1).donate(0, { value: ONE });
      await tracker.connect(beneficiary).withdraw(0);
      await expect(tracker.connect(beneficiary).withdraw(0)).to.be.revertedWithCustomError(tracker, "NothingToWithdraw");
    });

    it("still works while the contract is paused (funds can never be locked)", async function () {
      const { tracker, owner, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(donor1).donate(0, { value: ONE });
      await tracker.connect(owner).pause();
      await expect(tracker.connect(beneficiary).withdraw(0)).to.changeEtherBalance(beneficiary, ONE);
    });
  });

  describe("all-or-nothing campaigns", function () {
    it("blocks withdrawal until the goal is reached", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: true });
      await tracker.connect(donor1).donate(0, { value: ONE });
      await expect(tracker.connect(beneficiary).withdraw(0)).to.be.revertedWithCustomError(tracker, "GoalNotReached");

      await tracker.connect(donor1).donate(0, { value: GOAL - ONE });
      await expect(tracker.connect(beneficiary).withdraw(0)).to.changeEtherBalance(beneficiary, GOAL);
    });

    it("refunds donors after the deadline if the goal was missed", async function () {
      const { tracker, creator, beneficiary, donor1, donor2 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: true });
      await tracker.connect(donor1).donate(0, { value: ONE });
      await tracker.connect(donor2).donate(0, { value: ONE * 2n });
      await time.increase(WEEK + 1);

      await expect(tracker.connect(donor1).refund(0))
        .to.emit(tracker, "DonationRefunded")
        .withArgs(0, donor1.address, ONE);
      expect(await tracker.balanceOfCampaign(0)).to.equal(ONE * 2n);

      await expect(tracker.connect(donor2).refund(0)).to.changeEtherBalance(donor2, ONE * 2n);
      expect(await tracker.balanceOfCampaign(0)).to.equal(0);
      await expect(tracker.connect(beneficiary).withdraw(0)).to.be.revertedWithCustomError(tracker, "GoalNotReached");
    });

    it("prevents double refunds and refunds for non-donors", async function () {
      const { tracker, creator, beneficiary, donor1, stranger } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: true });
      await tracker.connect(donor1).donate(0, { value: ONE });
      await time.increase(WEEK + 1);

      await tracker.connect(donor1).refund(0);
      await expect(tracker.connect(donor1).refund(0)).to.be.revertedWithCustomError(tracker, "NothingToWithdraw");
      await expect(tracker.connect(stranger).refund(0)).to.be.revertedWithCustomError(tracker, "NothingToWithdraw");
    });

    it("does not allow refunds before the campaign ends", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: true });
      await tracker.connect(donor1).donate(0, { value: ONE });
      await expect(tracker.connect(donor1).refund(0)).to.be.revertedWithCustomError(tracker, "RefundNotAvailable");
    });

    it("allows refunds right after an early close if the goal was missed", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: true });
      await tracker.connect(donor1).donate(0, { value: ONE });
      await tracker.connect(creator).closeCampaign(0);
      await expect(tracker.connect(donor1).refund(0)).to.changeEtherBalance(donor1, ONE);
    });

    it("does not allow refunds once the goal was reached", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: true });
      await tracker.connect(donor1).donate(0, { value: GOAL });
      await time.increase(WEEK + 1);
      await expect(tracker.connect(donor1).refund(0)).to.be.revertedWithCustomError(tracker, "RefundNotAvailable");
    });

    it("does not allow refunds on keep-what-you-raise campaigns", async function () {
      const { tracker, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { allOrNothing: false });
      await tracker.connect(donor1).donate(0, { value: ONE });
      await time.increase(WEEK + 1);
      await expect(tracker.connect(donor1).refund(0)).to.be.revertedWithCustomError(tracker, "RefundNotAvailable");
    });
  });

  describe("closeCampaign", function () {
    it("only the creator can close, and only once", async function () {
      const { tracker, creator, beneficiary, stranger } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);

      await expect(tracker.connect(stranger).closeCampaign(0)).to.be.revertedWithCustomError(tracker, "NotAuthorized");
      await expect(tracker.connect(creator).closeCampaign(0))
        .to.emit(tracker, "CampaignClosed")
        .withArgs(0);
      await expect(tracker.connect(creator).closeCampaign(0)).to.be.revertedWithCustomError(tracker, "CampaignNotAccepting");
    });
  });

  describe("pause", function () {
    it("only the owner can pause and unpause", async function () {
      const { tracker, owner, stranger } = await loadFixture(deployFixture);
      await expect(tracker.connect(stranger).pause())
        .to.be.revertedWithCustomError(tracker, "OwnableUnauthorizedAccount")
        .withArgs(stranger.address);

      await tracker.connect(owner).pause();
      await expect(tracker.connect(stranger).unpause()).to.be.revertedWithCustomError(
        tracker,
        "OwnableUnauthorizedAccount"
      );
      await tracker.connect(owner).unpause();
    });

    it("blocks new campaigns and donations while paused, resumes after unpause", async function () {
      const { tracker, owner, creator, beneficiary, donor1 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(owner).pause();

      const deadline = (await time.latest()) + WEEK;
      await expect(
        tracker.connect(creator).createCampaign("Another", beneficiary.address, GOAL, deadline, false)
      ).to.be.revertedWithCustomError(tracker, "EnforcedPause");
      await expect(tracker.connect(donor1).donate(0, { value: ONE })).to.be.revertedWithCustomError(tracker, "EnforcedPause");

      await tracker.connect(owner).unpause();
      await expect(tracker.connect(donor1).donate(0, { value: ONE })).to.emit(tracker, "DonationReceived");
    });
  });

  describe("security", function () {
    it("resists a reentrancy attack from a malicious beneficiary", async function () {
      const { tracker, creator, donor1 } = await loadFixture(deployFixture);
      const Attacker = await ethers.getContractFactory("ReentrantBeneficiary");
      const attacker = await Attacker.deploy(await tracker.getAddress());
      await attacker.waitForDeployment();
      const attackerAddress = await attacker.getAddress();

      const deadline = (await time.latest()) + WEEK;
      await tracker.connect(creator).createCampaign("Trap", attackerAddress, GOAL, deadline, false);
      await tracker.connect(donor1).donate(0, { value: ONE });

      await attacker.triggerWithdraw(0);

      expect(await attacker.reentryBlocked()).to.equal(true);
      expect(await attacker.reentrySucceeded()).to.equal(false);
      expect(await ethers.provider.getBalance(attackerAddress)).to.equal(ONE); // exactly once
      expect(await tracker.balanceOfCampaign(0)).to.equal(0);
    });

    it("keeps accounting consistent: contract balance equals sum of campaign balances", async function () {
      const { tracker, creator, beneficiary, donor1, donor2 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary, { name: "A" });
      await newCampaign(tracker, creator, beneficiary, { name: "B", allOrNothing: true });

      await tracker.connect(donor1).donate(0, { value: ONE });
      await tracker.connect(donor2).donate(1, { value: ONE * 2n });
      await tracker.connect(donor1).donate(1, { value: ONE });
      await tracker.connect(beneficiary).withdraw(0);
      await time.increase(WEEK + 1);
      await tracker.connect(donor2).refund(1);

      const total = (await tracker.balanceOfCampaign(0)) + (await tracker.balanceOfCampaign(1));
      expect(await ethers.provider.getBalance(await tracker.getAddress())).to.equal(total);
    });
  });

  describe("read helpers", function () {
    it("paginates the donation history", async function () {
      const { tracker, creator, beneficiary, donor1, donor2 } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await tracker.connect(donor1).donate(0, { value: 1n });
      await tracker.connect(donor2).donate(0, { value: 2n });
      await tracker.connect(donor1).donate(0, { value: 3n });

      const page = await tracker.getDonations(0, 1, 2);
      expect(page.length).to.equal(2);
      expect(page[0].donor).to.equal(donor2.address);
      expect(page[0].amount).to.equal(2n);
      expect(page[1].amount).to.equal(3n);

      expect((await tracker.getDonations(0, 0, 100)).length).to.equal(3);
      expect((await tracker.getDonations(0, 10, 5)).length).to.equal(0);
    });

    it("reverts for out-of-range lookups", async function () {
      const { tracker, creator, beneficiary } = await loadFixture(deployFixture);
      await newCampaign(tracker, creator, beneficiary);
      await expect(tracker.getDonation(0, 0)).to.be.revertedWithCustomError(tracker, "InvalidInput");
      await expect(tracker.getCampaign(5)).to.be.revertedWithCustomError(tracker, "InvalidCampaign");
    });
  });
});
