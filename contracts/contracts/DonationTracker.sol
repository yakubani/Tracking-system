// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title DonationTracker
/// @notice School-project prototype. NOT audited. Use on testnets only.
/// @dev Features:
///  - Anyone can create a campaign (name, beneficiary, goal, deadline).
///  - Donors send the chain's native token; every donation is recorded on-chain.
///  - Two campaign modes:
///      * Keep-what-you-raise: beneficiary may withdraw at any time.
///      * All-or-nothing: beneficiary may withdraw only once the goal is met;
///        if the goal is missed, donors can reclaim their money (refund).
///  - Owner can pause new campaigns and donations in an emergency. Withdrawals
///    and refunds are NEVER paused, so funds can't be locked by a pause.
///  - Plain ETH transfers are rejected (no receive/fallback), so money can only
///    enter through donate() and is always attributed to a campaign.
contract DonationTracker is Ownable, Pausable, ReentrancyGuard {
    // ------------------------------------------------------------------
    // Types & storage
    // ------------------------------------------------------------------

    uint256 public constant MAX_NAME_LENGTH = 100;

    struct Campaign {
        string name;
        address creator;
        address payable beneficiary;
        uint256 goal; // in wei
        uint256 deadline; // unix timestamp; donations stop after this
        uint256 totalRaised;
        uint256 totalWithdrawn;
        uint256 totalRefunded;
        bool allOrNothing;
        bool active; // false once the creator closes the campaign
    }

    struct Donation {
        address donor;
        uint256 amount;
        uint256 timestamp;
    }

    Campaign[] private _campaigns;
    mapping(uint256 => Donation[]) private _donations;

    /// campaignId => donor => total ever donated
    mapping(uint256 => mapping(address => uint256)) public donorTotals;
    /// campaignId => donor => total already refunded
    mapping(uint256 => mapping(address => uint256)) public refunded;

    // ------------------------------------------------------------------
    // Events & errors
    // ------------------------------------------------------------------

    event CampaignCreated(
        uint256 indexed campaignId,
        string name,
        address indexed beneficiary,
        uint256 goal,
        uint256 deadline,
        bool allOrNothing
    );
    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount,
        uint256 timestamp
    );
    event FundsWithdrawn(uint256 indexed campaignId, address indexed beneficiary, uint256 amount);
    event DonationRefunded(uint256 indexed campaignId, address indexed donor, uint256 amount);
    event CampaignClosed(uint256 indexed campaignId);

    error InvalidCampaign();
    error InvalidInput();
    error CampaignNotAccepting();
    error ZeroAmount();
    error NotAuthorized();
    error GoalNotReached();
    error RefundNotAvailable();
    error NothingToWithdraw();
    error TransferFailed();

    // ------------------------------------------------------------------
    // Setup
    // ------------------------------------------------------------------

    constructor() Ownable(msg.sender) {}

    modifier campaignExists(uint256 id) {
        if (id >= _campaigns.length) revert InvalidCampaign();
        _;
    }

    // ------------------------------------------------------------------
    // Write functions
    // ------------------------------------------------------------------

    /// @notice Create a new donation campaign.
    /// @param name Human-readable campaign name (1..MAX_NAME_LENGTH bytes).
    /// @param beneficiary Address allowed to withdraw the funds.
    /// @param goal Target amount in wei (must be > 0).
    /// @param deadline Unix timestamp in the future after which donations stop.
    /// @param allOrNothing If true, funds are released only if goal is met;
    ///        otherwise donors can claim refunds.
    function createCampaign(
        string calldata name,
        address payable beneficiary,
        uint256 goal,
        uint256 deadline,
        bool allOrNothing
    ) external whenNotPaused returns (uint256 id) {
        uint256 nameLength = bytes(name).length;
        if (
            nameLength == 0 ||
            nameLength > MAX_NAME_LENGTH ||
            beneficiary == address(0) ||
            goal == 0 ||
            deadline <= block.timestamp
        ) revert InvalidInput();

        _campaigns.push(
            Campaign({
                name: name,
                creator: msg.sender,
                beneficiary: beneficiary,
                goal: goal,
                deadline: deadline,
                totalRaised: 0,
                totalWithdrawn: 0,
                totalRefunded: 0,
                allOrNothing: allOrNothing,
                active: true
            })
        );
        id = _campaigns.length - 1;
        emit CampaignCreated(id, name, beneficiary, goal, deadline, allOrNothing);
    }

    /// @notice Donate native tokens to a campaign.
    function donate(uint256 id) external payable whenNotPaused campaignExists(id) {
        Campaign storage c = _campaigns[id];
        if (!c.active || block.timestamp > c.deadline) revert CampaignNotAccepting();
        if (msg.value == 0) revert ZeroAmount();

        c.totalRaised += msg.value;
        donorTotals[id][msg.sender] += msg.value;
        _donations[id].push(Donation(msg.sender, msg.value, block.timestamp));

        emit DonationReceived(id, msg.sender, msg.value, block.timestamp);
    }

    /// @notice Beneficiary withdraws everything currently available.
    function withdraw(uint256 id) external nonReentrant campaignExists(id) {
        Campaign storage c = _campaigns[id];
        if (msg.sender != c.beneficiary) revert NotAuthorized();
        if (c.allOrNothing && c.totalRaised < c.goal) revert GoalNotReached();

        uint256 amount = c.totalRaised - c.totalWithdrawn - c.totalRefunded;
        if (amount == 0) revert NothingToWithdraw();

        // Effects before interaction (checks-effects-interactions).
        c.totalWithdrawn += amount;

        (bool ok, ) = c.beneficiary.call{value: amount}("");
        if (!ok) revert TransferFailed();

        emit FundsWithdrawn(id, c.beneficiary, amount);
    }

    /// @notice Donor reclaims their money from a failed all-or-nothing campaign.
    /// @dev Available when the campaign is all-or-nothing, the goal was NOT
    ///      reached, and the campaign has ended (deadline passed or closed).
    function refund(uint256 id) external nonReentrant campaignExists(id) {
        Campaign storage c = _campaigns[id];
        if (!c.allOrNothing || c.totalRaised >= c.goal) revert RefundNotAvailable();
        if (c.active && block.timestamp <= c.deadline) revert RefundNotAvailable();

        uint256 amount = donorTotals[id][msg.sender] - refunded[id][msg.sender];
        if (amount == 0) revert NothingToWithdraw();

        refunded[id][msg.sender] += amount;
        c.totalRefunded += amount;

        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        if (!ok) revert TransferFailed();

        emit DonationRefunded(id, msg.sender, amount);
    }

    /// @notice Creator stops new donations early. Withdrawals/refunds still work.
    function closeCampaign(uint256 id) external campaignExists(id) {
        Campaign storage c = _campaigns[id];
        if (msg.sender != c.creator) revert NotAuthorized();
        if (!c.active) revert CampaignNotAccepting();
        c.active = false;
        emit CampaignClosed(id);
    }

    // ------------------------------------------------------------------
    // Owner emergency controls (only affect new campaigns and donations)
    // ------------------------------------------------------------------

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    // ------------------------------------------------------------------
    // Read functions (the "tracking" part)
    // ------------------------------------------------------------------

    function campaignCount() external view returns (uint256) {
        return _campaigns.length;
    }

    function getCampaign(uint256 id) external view campaignExists(id) returns (Campaign memory) {
        return _campaigns[id];
    }

    function donationCount(uint256 id) external view campaignExists(id) returns (uint256) {
        return _donations[id].length;
    }

    function getDonation(uint256 id, uint256 index)
        external
        view
        campaignExists(id)
        returns (Donation memory)
    {
        if (index >= _donations[id].length) revert InvalidInput();
        return _donations[id][index];
    }

    /// @notice Paginated donation history so large campaigns don't hit gas limits.
    function getDonations(uint256 id, uint256 offset, uint256 limit)
        external
        view
        campaignExists(id)
        returns (Donation[] memory page)
    {
        Donation[] storage all = _donations[id];
        if (offset >= all.length) return new Donation[](0);

        uint256 remaining = all.length - offset;
        uint256 n = limit < remaining ? limit : remaining;

        page = new Donation[](n);
        for (uint256 i = 0; i < n; i++) {
            page[i] = all[offset + i];
        }
    }

    /// @notice Funds still held by the contract for this campaign.
    function balanceOfCampaign(uint256 id) external view campaignExists(id) returns (uint256) {
        Campaign storage c = _campaigns[id];
        return c.totalRaised - c.totalWithdrawn - c.totalRefunded;
    }
}
