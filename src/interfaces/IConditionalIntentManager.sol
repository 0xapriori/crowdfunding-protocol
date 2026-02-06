// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./ICampaign.sol";

interface IConditionalIntentManager {
    struct ConditionalIntent {
        uint256 id;
        address backer;
        uint256 amount;
        ICampaign.IntentType intentType;
        bytes conditionData;
        bool executed;
        bool cancelled;
    }

    function createIdentityIntent(
        uint256 campaignId,
        address targetAddress,
        uint256 minAmount
    ) external payable returns (uint256 intentId);

    function createThresholdIntent(
        uint256 campaignId,
        uint256 thresholdPercentage,
        uint256 withinSeconds
    ) external payable returns (uint256 intentId);

    function createCategoryIntent(
        bytes32 categoryHash,
        uint256 maxAmount
    ) external payable returns (uint256 intentId);

    function createBonusIntent(
        uint256 minBonusRateBps
    ) external payable returns (uint256 intentId);

    function cancelIntent(uint256 intentId) external;
    function executeIntent(uint256 intentId, uint256 campaignId) external;

    function checkAndExecuteIntents(uint256 campaignId) external;

    event IntentCreated(uint256 indexed intentId, address indexed backer, ICampaign.IntentType intentType);
    event IntentExecuted(uint256 indexed intentId, uint256 indexed campaignId);
    event IntentCancelled(uint256 indexed intentId);
}