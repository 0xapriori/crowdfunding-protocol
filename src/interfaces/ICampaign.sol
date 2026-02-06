// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./ICrowdfundFactory.sol";

interface ICampaign {
    struct Contribution {
        address backer;
        uint256 amount;
        uint256 timestamp;
        uint256 rewardTierId;
        bool refundClaimed;
        bool isConditional;
        bytes32 conditionHash;
    }

    enum IntentType {
        IdentityBased,
        ThresholdBased,
        CategoryBased,
        BonusBased
    }

    function contribute(uint256 rewardTierId) external payable;
    
    function contributeConditional(
        uint256 rewardTierId,
        IntentType intentType,
        bytes calldata conditionData
    ) external payable;

    function settle() external;

    function claimRefundAndBonus() external;
    function creatorWithdraw() external;

    function cancel() external;
    function updateMetadata(string calldata newURI) external;

    function getContribution(address backer) external view returns (Contribution memory);
    function calculateRefundBonus(address backer) external view returns (uint256 refund, uint256 bonus);
    function getTimeRemaining() external view returns (uint256);
    function getFundingProgress() external view returns (uint256 raised, uint256 goal, uint256 percentage);

    event ContributionReceived(address indexed backer, uint256 amount, uint256 rewardTierId);
    event ConditionalIntentCreated(uint256 indexed intentId, address indexed backer, IntentType intentType);
    event CampaignSettled(ICrowdfundFactory.CampaignState finalState, uint256 totalRaised);
    event RefundClaimed(address indexed backer, uint256 refund, uint256 bonus);
    event FundsWithdrawn(address indexed creator, uint256 amount);
}