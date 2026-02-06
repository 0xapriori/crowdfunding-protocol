// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./interfaces/IConditionalIntentManager.sol";
import "./interfaces/ICrowdfundFactory.sol";
import "./Campaign.sol";

contract ConditionalIntentManager is IConditionalIntentManager, ReentrancyGuard, Ownable {
    uint256 public nextIntentId = 1;
    
    mapping(uint256 => ConditionalIntent) public intents;
    mapping(address => uint256[]) public backerIntents;
    mapping(uint256 => uint256[]) public campaignIntents; // campaignId => intentIds

    ICrowdfundFactory public immutable factory;

    constructor(address _factory) Ownable(msg.sender) {
        factory = ICrowdfundFactory(_factory);
    }

    function createIdentityIntent(
        uint256 campaignId,
        address targetAddress,
        uint256 minAmount
    ) external payable nonReentrant returns (uint256 intentId) {
        require(msg.value > 0, "Must escrow funds");
        require(targetAddress != address(0), "Invalid target");
        require(minAmount > 0, "Invalid min amount");

        intentId = nextIntentId++;

        bytes memory conditionData = abi.encode(campaignId, targetAddress, minAmount);

        intents[intentId] = ConditionalIntent({
            id: intentId,
            backer: msg.sender,
            amount: msg.value,
            intentType: ICampaign.IntentType.IdentityBased,
            conditionData: conditionData,
            executed: false,
            cancelled: false
        });

        backerIntents[msg.sender].push(intentId);
        campaignIntents[campaignId].push(intentId);

        emit IntentCreated(intentId, msg.sender, ICampaign.IntentType.IdentityBased);
        return intentId;
    }

    function createThresholdIntent(
        uint256 campaignId,
        uint256 thresholdPercentage,
        uint256 withinSeconds
    ) external payable nonReentrant returns (uint256 intentId) {
        require(msg.value > 0, "Must escrow funds");
        require(thresholdPercentage > 0 && thresholdPercentage <= 10000, "Invalid threshold");
        require(withinSeconds > 0, "Invalid time");

        intentId = nextIntentId++;

        bytes memory conditionData = abi.encode(campaignId, thresholdPercentage, withinSeconds, block.timestamp);

        intents[intentId] = ConditionalIntent({
            id: intentId,
            backer: msg.sender,
            amount: msg.value,
            intentType: ICampaign.IntentType.ThresholdBased,
            conditionData: conditionData,
            executed: false,
            cancelled: false
        });

        backerIntents[msg.sender].push(intentId);
        campaignIntents[campaignId].push(intentId);

        emit IntentCreated(intentId, msg.sender, ICampaign.IntentType.ThresholdBased);
        return intentId;
    }

    function createCategoryIntent(
        bytes32 categoryHash,
        uint256 maxAmount
    ) external payable nonReentrant returns (uint256 intentId) {
        require(msg.value > 0, "Must escrow funds");
        require(categoryHash != bytes32(0), "Invalid category");
        require(maxAmount >= msg.value, "Max amount too low");

        intentId = nextIntentId++;

        bytes memory conditionData = abi.encode(categoryHash, maxAmount);

        intents[intentId] = ConditionalIntent({
            id: intentId,
            backer: msg.sender,
            amount: msg.value,
            intentType: ICampaign.IntentType.CategoryBased,
            conditionData: conditionData,
            executed: false,
            cancelled: false
        });

        backerIntents[msg.sender].push(intentId);

        emit IntentCreated(intentId, msg.sender, ICampaign.IntentType.CategoryBased);
        return intentId;
    }

    function createBonusIntent(
        uint256 minBonusRateBps
    ) external payable nonReentrant returns (uint256 intentId) {
        require(msg.value > 0, "Must escrow funds");
        require(minBonusRateBps > 0 && minBonusRateBps <= 10000, "Invalid bonus rate");

        intentId = nextIntentId++;

        bytes memory conditionData = abi.encode(minBonusRateBps);

        intents[intentId] = ConditionalIntent({
            id: intentId,
            backer: msg.sender,
            amount: msg.value,
            intentType: ICampaign.IntentType.BonusBased,
            conditionData: conditionData,
            executed: false,
            cancelled: false
        });

        backerIntents[msg.sender].push(intentId);

        emit IntentCreated(intentId, msg.sender, ICampaign.IntentType.BonusBased);
        return intentId;
    }

    function cancelIntent(uint256 intentId) external nonReentrant {
        ConditionalIntent storage intent = intents[intentId];
        require(intent.id != 0, "Intent does not exist");
        require(intent.backer == msg.sender, "Not intent owner");
        require(!intent.executed, "Already executed");
        require(!intent.cancelled, "Already cancelled");

        intent.cancelled = true;

        // Refund escrowed funds
        (bool success,) = msg.sender.call{value: intent.amount}("");
        require(success, "Refund failed");

        emit IntentCancelled(intentId);
    }

    function executeIntent(uint256 intentId, uint256 campaignId) external nonReentrant {
        ConditionalIntent storage intent = intents[intentId];
        require(intent.id != 0, "Intent does not exist");
        require(!intent.executed, "Already executed");
        require(!intent.cancelled, "Intent cancelled");

        bool conditionMet = _checkCondition(intentId, campaignId);
        require(conditionMet, "Condition not met");

        intent.executed = true;

        // Get campaign contract and contribute
        address campaignContract = factory.getCampaignContract(campaignId);
        require(campaignContract != address(0), "Campaign not found");

        Campaign campaign = Campaign(payable(campaignContract));
        
        // Execute contribution on behalf of the backer
        // Note: This requires the campaign contract to accept contributions from this contract
        (bool success,) = campaignContract.call{value: intent.amount}(
            abi.encodeWithSignature("contribute(uint256)", 0)
        );
        require(success, "Contribution failed");

        emit IntentExecuted(intentId, campaignId);
    }

    function checkAndExecuteIntents(uint256 campaignId) external {
        uint256[] memory intentIds = campaignIntents[campaignId];
        
        for (uint i = 0; i < intentIds.length; i++) {
            uint256 intentId = intentIds[i];
            ConditionalIntent storage intent = intents[intentId];
            
            if (!intent.executed && !intent.cancelled && _checkCondition(intentId, campaignId)) {
                try this.executeIntent(intentId, campaignId) {
                    // Intent executed successfully
                } catch {
                    // Intent execution failed, continue with next
                }
            }
        }
    }

    function _checkCondition(uint256 intentId, uint256 campaignId) internal view returns (bool) {
        ConditionalIntent storage intent = intents[intentId];

        if (intent.intentType == ICampaign.IntentType.IdentityBased) {
            return _checkIdentityCondition(intentId, campaignId);
        } else if (intent.intentType == ICampaign.IntentType.ThresholdBased) {
            return _checkThresholdCondition(intentId, campaignId);
        } else if (intent.intentType == ICampaign.IntentType.CategoryBased) {
            return _checkCategoryCondition(intentId, campaignId);
        } else if (intent.intentType == ICampaign.IntentType.BonusBased) {
            return _checkBonusCondition(intentId, campaignId);
        }
        
        return false;
    }

    function _checkIdentityCondition(uint256 intentId, uint256 campaignId) internal view returns (bool) {
        ConditionalIntent storage intent = intents[intentId];
        (uint256 expectedCampaignId, address targetAddress, uint256 minAmount) = 
            abi.decode(intent.conditionData, (uint256, address, uint256));

        if (expectedCampaignId != campaignId) return false;

        address campaignContract = factory.getCampaignContract(campaignId);
        if (campaignContract == address(0)) return false;

        Campaign campaign = Campaign(payable(campaignContract));
        ICampaign.Contribution memory contribution = campaign.getContribution(targetAddress);
        
        return contribution.amount >= minAmount;
    }

    function _checkThresholdCondition(uint256 intentId, uint256 campaignId) internal view returns (bool) {
        ConditionalIntent storage intent = intents[intentId];
        (uint256 expectedCampaignId, uint256 thresholdPercentage, uint256 withinSeconds, uint256 startTime) = 
            abi.decode(intent.conditionData, (uint256, uint256, uint256, uint256));

        if (expectedCampaignId != campaignId) return false;
        if (block.timestamp > startTime + withinSeconds) return false;

        address campaignContract = factory.getCampaignContract(campaignId);
        if (campaignContract == address(0)) return false;

        Campaign campaign = Campaign(payable(campaignContract));
        (uint256 raised, uint256 goal,) = campaign.getFundingProgress();
        
        uint256 currentPercentage = goal > 0 ? (raised * 10000) / goal : 0;
        return currentPercentage >= thresholdPercentage;
    }

    function _checkCategoryCondition(uint256 intentId, uint256 campaignId) internal view returns (bool) {
        ConditionalIntent storage intent = intents[intentId];
        (bytes32 categoryHash, uint256 maxAmount) = abi.decode(intent.conditionData, (bytes32, uint256));

        // For now, we'll use a simple metadata hash check
        // In a full implementation, this would check campaign metadata
        ICrowdfundFactory.CampaignData memory campaign = factory.getCampaign(campaignId);
        bytes32 metadataHash = keccak256(abi.encodePacked(campaign.metadataURI));
        
        // Simple category matching - would be more sophisticated in practice
        return keccak256(abi.encodePacked(metadataHash)) == categoryHash && intent.amount <= maxAmount;
    }

    function _checkBonusCondition(uint256 intentId, uint256 campaignId) internal view returns (bool) {
        ConditionalIntent storage intent = intents[intentId];
        uint256 minBonusRateBps = abi.decode(intent.conditionData, (uint256));

        ICrowdfundFactory.CampaignData memory campaign = factory.getCampaign(campaignId);
        return campaign.bonusRate >= minBonusRateBps;
    }

    // View functions
    function getIntent(uint256 intentId) external view returns (ConditionalIntent memory) {
        require(intents[intentId].id != 0, "Intent does not exist");
        return intents[intentId];
    }

    function getBackerIntents(address backer) external view returns (uint256[] memory) {
        return backerIntents[backer];
    }

    function getCampaignIntents(uint256 campaignId) external view returns (uint256[] memory) {
        return campaignIntents[campaignId];
    }
}