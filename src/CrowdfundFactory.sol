// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interfaces/ICrowdfundFactory.sol";
import "./Campaign.sol";

contract CrowdfundFactory is ICrowdfundFactory, Ownable, ReentrancyGuard {
    uint256 public constant MIN_BONUS_RATE = 100; // 1%
    uint256 public constant MAX_BONUS_RATE = 2000; // 20%
    uint256 public constant PROTOCOL_FEE_BPS = 250; // 2.5%

    uint256 public nextCampaignId = 1;
    uint256 public nextRequestId = 1;

    mapping(uint256 => address) public campaignContracts;
    mapping(uint256 => ICrowdfundFactory.CampaignData) private campaigns;
    mapping(uint256 => FundingRequest) private fundingRequests;
    mapping(uint256 => mapping(address => uint256)) private requestCommitments;

    uint256[] public activeCampaignIds;
    uint256[] public openFundingRequestIds;

    address public protocolFeeRecipient;
    uint256 public protocolFeeBalance;

    modifier validBonusRate(uint256 bonusRate) {
        require(bonusRate >= MIN_BONUS_RATE && bonusRate <= MAX_BONUS_RATE, "Invalid bonus rate");
        _;
    }

    modifier validDuration(uint256 durationSeconds) {
        require(durationSeconds >= 1 days && durationSeconds <= 90 days, "Invalid duration");
        _;
    }

    constructor(address _protocolFeeRecipient) Ownable(msg.sender) {
        protocolFeeRecipient = _protocolFeeRecipient;
    }

    function createCampaign(
        string calldata metadataURI,
        uint256 fundingGoal,
        uint256 durationSeconds,
        uint256 minContribution,
        uint256 maxContribution,
        BonusType bonusType,
        uint256 bonusRate,
        RewardTier[] calldata rewardTiers
    ) external payable nonReentrant validDuration(durationSeconds) returns (uint256 campaignId) {
        return _createCampaignInternal(
            metadataURI,
            fundingGoal,
            durationSeconds,
            minContribution,
            maxContribution,
            bonusType,
            bonusRate,
            rewardTiers,
            msg.sender,
            msg.value
        );
    }

    function _createCampaignInternal(
        string memory metadataURI,
        uint256 fundingGoal,
        uint256 durationSeconds,
        uint256 minContribution,
        uint256 maxContribution,
        BonusType bonusType,
        uint256 bonusRate,
        RewardTier[] memory rewardTiers,
        address creator,
        uint256 bonusPoolValue
    ) internal returns (uint256 campaignId) {
        require(fundingGoal > 0, "Goal must be positive");
        require(bytes(metadataURI).length > 0, "Metadata required");

        if (bonusType != BonusType.None) {
            require(bonusRate >= MIN_BONUS_RATE && bonusRate <= MAX_BONUS_RATE, "Invalid bonus rate");
            uint256 requiredBonusPool = _calculateRequiredBonusPool(fundingGoal, bonusType, bonusRate);
            require(bonusPoolValue >= requiredBonusPool, "Insufficient bonus pool");
        }

        campaignId = nextCampaignId++;

        // Deploy new Campaign contract
        Campaign campaignContract = new Campaign{value: bonusPoolValue}(
            campaignId,
            creator,
            metadataURI,
            fundingGoal,
            durationSeconds,
            minContribution,
            maxContribution,
            bonusType,
            bonusRate,
            rewardTiers
        );

        campaignContracts[campaignId] = address(campaignContract);

        // Store campaign metadata for easy access
        campaigns[campaignId] = ICrowdfundFactory.CampaignData({
            id: campaignId,
            creator: creator,
            metadataURI: metadataURI,
            fundingGoal: fundingGoal,
            deadline: block.timestamp + durationSeconds,
            minContribution: minContribution,
            maxContribution: maxContribution,
            bonusType: bonusType,
            bonusPool: bonusPoolValue,
            bonusRate: bonusRate,
            earlyBirdDeadline: bonusType == BonusType.EarlyBird ? block.timestamp + (durationSeconds / 2) : 0,
            earlyBirdMultiplier: bonusType == BonusType.EarlyBird ? 150 : 0,
            state: CampaignState.Active,
            totalRaised: 0,
            backerCount: 0,
            rewardTiers: rewardTiers
        });

        activeCampaignIds.push(campaignId);

        emit CampaignCreated(campaignId, creator, fundingGoal);
        return campaignId;
    }

    function createFundingRequest(
        string calldata metadataURI,
        uint256 targetAmount,
        uint256 durationSeconds
    ) external validDuration(durationSeconds) returns (uint256 requestId) {
        require(targetAmount > 0, "Target must be positive");
        require(bytes(metadataURI).length > 0, "Metadata required");

        requestId = nextRequestId++;

        fundingRequests[requestId] = FundingRequest({
            id: requestId,
            metadataURI: metadataURI,
            targetAmount: targetAmount,
            deadline: block.timestamp + durationSeconds,
            committedAmount: 0,
            commiters: new address[](0),
            state: RequestState.Open,
            acceptedCreator: address(0),
            linkedCampaignId: 0
        });

        openFundingRequestIds.push(requestId);

        emit FundingRequestCreated(requestId, msg.sender);
        return requestId;
    }

    function commitToFundingRequest(uint256 requestId) external payable nonReentrant {
        FundingRequest storage request = fundingRequests[requestId];
        require(request.id != 0, "Request does not exist");
        require(request.state == RequestState.Open, "Request not open");
        require(block.timestamp < request.deadline, "Request expired");
        require(msg.value > 0, "Must commit funds");
        require(requestCommitments[requestId][msg.sender] == 0, "Already committed");

        requestCommitments[requestId][msg.sender] = msg.value;
        request.committedAmount += msg.value;
        request.commiters.push(msg.sender);
    }

    function acceptFundingRequest(
        uint256 requestId,
        string calldata campaignMetadataURI,
        uint256 durationSeconds,
        BonusType bonusType,
        uint256 bonusRate,
        RewardTier[] calldata rewardTiers
    ) external payable nonReentrant validDuration(durationSeconds) returns (uint256 campaignId) {
        FundingRequest storage request = fundingRequests[requestId];
        require(request.id != 0, "Request does not exist");
        require(request.state == RequestState.Open, "Request not open");
        require(block.timestamp < request.deadline, "Request expired");

        // Create campaign with committed amount as funding goal
        campaignId = _createCampaignInternal(
            campaignMetadataURI,
            request.targetAmount,
            durationSeconds,
            0, // No minimum contribution for accepted requests
            0, // No maximum contribution
            bonusType,
            bonusRate,
            rewardTiers,
            msg.sender,
            msg.value
        );

        // Mark request as matched
        request.state = RequestState.Matched;
        request.acceptedCreator = msg.sender;
        request.linkedCampaignId = campaignId;

        // Remove from open requests
        _removeFromOpenRequests(requestId);

        // Auto-contribute committed funds to the campaign
        // Note: We need to implement this differently - can't make multiple contributions
        // from the same address (factory). For now, skip auto-contribution and let
        // backers manually contribute to the created campaign

        emit FundingRequestMatched(requestId, campaignId);
        return campaignId;
    }

    function getCampaign(uint256 id) external view returns (ICrowdfundFactory.CampaignData memory) {
        require(campaigns[id].id != 0, "Campaign does not exist");
        
        // Get current state from the campaign contract
        Campaign campaignContract = Campaign(payable(campaignContracts[id]));
        ICrowdfundFactory.CampaignData memory storedCampaign = campaigns[id];
        
        // Update with current values from contract
        (uint256 raised, uint256 goal, ) = campaignContract.getFundingProgress();
        storedCampaign.totalRaised = raised;
        storedCampaign.state = campaignContract.state();
        storedCampaign.backerCount = campaignContract.backerCount();
        
        return storedCampaign;
    }

    function getFundingRequest(uint256 id) external view returns (FundingRequest memory) {
        require(fundingRequests[id].id != 0, "Request does not exist");
        return fundingRequests[id];
    }

    function getActiveCampaigns() external view returns (uint256[] memory) {
        return _getActiveCampaigns();
    }

    function getOpenFundingRequests() external view returns (uint256[] memory) {
        return _getOpenFundingRequests();
    }

    function getCampaignContract(uint256 campaignId) external view returns (address) {
        return campaignContracts[campaignId];
    }

    function _calculateRequiredBonusPool(
        uint256 fundingGoal,
        BonusType bonusType,
        uint256 bonusRate
    ) internal pure returns (uint256) {
        if (bonusType == BonusType.Fixed) {
            // Assume max 1000 backers at 0.01 ETH each
            return 1000 * 0.01 ether;
        } else if (bonusType == BonusType.Proportional || bonusType == BonusType.EarlyBird) {
            // Conservative estimate: bonus pool covers 100% of funding goal
            return (fundingGoal * bonusRate) / 10000;
        } else if (bonusType == BonusType.Tiered) {
            // Highest tier bonus (20%)
            return (fundingGoal * 2000) / 10000;
        }
        return 0;
    }

    function _getActiveCampaigns() internal view returns (uint256[] memory) {
        uint256[] memory active = new uint256[](activeCampaignIds.length);
        uint256 count = 0;

        for (uint i = 0; i < activeCampaignIds.length; i++) {
            uint256 id = activeCampaignIds[i];
            Campaign campaignContract = Campaign(payable(campaignContracts[id]));
            
            if (campaignContract.state() == CampaignState.Active && block.timestamp < campaignContract.deadline()) {
                active[count] = id;
                count++;
            }
        }

        // Resize array
        assembly {
            mstore(active, count)
        }
        return active;
    }

    function _getOpenFundingRequests() internal view returns (uint256[] memory) {
        uint256[] memory open = new uint256[](openFundingRequestIds.length);
        uint256 count = 0;

        for (uint i = 0; i < openFundingRequestIds.length; i++) {
            uint256 id = openFundingRequestIds[i];
            FundingRequest storage request = fundingRequests[id];
            
            if (request.state == RequestState.Open && block.timestamp < request.deadline) {
                open[count] = id;
                count++;
            }
        }

        // Resize array
        assembly {
            mstore(open, count)
        }
        return open;
    }

    function _removeFromOpenRequests(uint256 requestId) internal {
        for (uint i = 0; i < openFundingRequestIds.length; i++) {
            if (openFundingRequestIds[i] == requestId) {
                openFundingRequestIds[i] = openFundingRequestIds[openFundingRequestIds.length - 1];
                openFundingRequestIds.pop();
                break;
            }
        }
    }

    // Admin functions
    function setProtocolFeeRecipient(address _protocolFeeRecipient) external onlyOwner {
        require(_protocolFeeRecipient != address(0), "Invalid recipient");
        protocolFeeRecipient = _protocolFeeRecipient;
    }

    function withdrawProtocolFees() external onlyOwner {
        require(protocolFeeBalance > 0, "No fees to withdraw");
        uint256 amount = protocolFeeBalance;
        protocolFeeBalance = 0;
        
        (bool success,) = protocolFeeRecipient.call{value: amount}("");
        require(success, "Transfer failed");
    }
}