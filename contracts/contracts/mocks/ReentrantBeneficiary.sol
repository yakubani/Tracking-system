// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {DonationTracker} from "../DonationTracker.sol";

/// @dev TEST ONLY. Never deploy this to a real network.
/// Acts as a malicious beneficiary that tries to call withdraw() again
/// while it is receiving funds, to prove the contract resists reentrancy.
contract ReentrantBeneficiary {
    DonationTracker public immutable tracker;
    uint256 public campaignId;
    bool private _attacking;

    bool public reentrySucceeded;
    bool public reentryBlocked;

    constructor(address trackerAddress) {
        tracker = DonationTracker(trackerAddress);
    }

    function triggerWithdraw(uint256 id) external {
        campaignId = id;
        _attacking = true;
        tracker.withdraw(id);
    }

    receive() external payable {
        if (_attacking) {
            _attacking = false;
            try tracker.withdraw(campaignId) {
                reentrySucceeded = true;
            } catch {
                reentryBlocked = true;
            }
        }
    }
}
