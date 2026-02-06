// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ICrowdfundFactory {
    enum BonusType {
        None,
        Fixed,
        Proportional,
        EarlyBird,
        Tiered
    }

    enum CampaignState {
        Active,
        Successful,
        Failed,
        Cancelled
    }

    struct RewardTier {
        uint256 minContribution;
        uint256 maxBackers;
        uint256 currentBackers;
        string rewardDescription;
    }

    struct CampaignData {
        uint256 id;
        address creator;
        string metadataURI;
        uint256 fundingGoal;
        uint256 deadline;
        uint256 minContribution;
        uint256 maxContribution;
        BonusType bonusType;
        uint256 bonusPool;
        uint256 bonusRate;
        uint256 earlyBirdDeadline;
        uint256 earlyBirdMultiplier;
        CampaignState state;
        uint256 totalRaised;
        uint256 backerCount;
        RewardTier[] rewardTiers;
    }

    struct FundingRequest {
        uint256 id;
        string metadataURI;
        uint256 targetAmount;
        uint256 deadline;
        uint256 committedAmount;
        address[] commiters;
        RequestState state;
        address acceptedCreator;
        uint256 linkedCampaignId;
    }

    enum RequestState {
        Open,
        Matched,
        Expired,
        Cancelled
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
    ) external payable returns (uint256 campaignId);

    function createFundingRequest(
        string calldata metadataURI,
        uint256 targetAmount,
        uint256 durationSeconds
    ) external returns (uint256 requestId);

    function acceptFundingRequest(
        uint256 requestId,
        string calldata campaignMetadataURI,
        uint256 durationSeconds,
        BonusType bonusType,
        uint256 bonusRate,
        RewardTier[] calldata rewardTiers
    ) external payable returns (uint256 campaignId);

    function getCampaign(uint256 id) external view returns (CampaignData memory);
    function getFundingRequest(uint256 id) external view returns (FundingRequest memory);
    function getActiveCampaigns() external view returns (uint256[] memory);
    function getOpenFundingRequests() external view returns (uint256[] memory);
    function getCampaignContract(uint256 campaignId) external view returns (address);

    event CampaignCreated(uint256 indexed id, address indexed creator, uint256 fundingGoal);
    event FundingRequestCreated(uint256 indexed id, address indexed requester);
    event FundingRequestMatched(uint256 indexed requestId, uint256 indexed campaignId);
}