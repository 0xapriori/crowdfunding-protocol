// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/CrowdfundFactory.sol";
import "../src/Campaign.sol";
import "../src/ConditionalIntentManager.sol";

contract CrowdfundingTest is Test {
    CrowdfundFactory public factory;
    ConditionalIntentManager public intentManager;
    
    address public creator = address(0x1);
    address public backer1 = address(0x2);
    address public backer2 = address(0x3);
    address public protocolFeeRecipient = address(0x4);
    
    uint256 public constant FUNDING_GOAL = 10 ether;
    uint256 public constant DURATION = 30 days;
    uint256 public constant MIN_CONTRIBUTION = 0.1 ether;
    uint256 public constant BONUS_RATE = 1000; // 10%
    
    string public constant METADATA_URI = "ipfs://QmTest";

    function setUp() public {
        factory = new CrowdfundFactory(protocolFeeRecipient);
        intentManager = new ConditionalIntentManager(address(factory));
        
        // Give test accounts some ETH
        vm.deal(creator, 100 ether);
        vm.deal(backer1, 50 ether);
        vm.deal(backer2, 50 ether);
    }

    function test_CreateCampaign() public {
        vm.startPrank(creator);
        
        ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](1);
        tiers[0] = ICrowdfundFactory.RewardTier({
            minContribution: 1 ether,
            maxBackers: 100,
            currentBackers: 0,
            rewardDescription: "Early Supporter NFT"
        });
        
        uint256 requiredBonusPool = 1 ether; // Conservative estimate
        
        uint256 campaignId = factory.createCampaign{value: requiredBonusPool}(
            METADATA_URI,
            FUNDING_GOAL,
            DURATION,
            MIN_CONTRIBUTION,
            0, // No max contribution
            ICrowdfundFactory.BonusType.Proportional,
            BONUS_RATE,
            tiers
        );
        
        vm.stopPrank();
        
        assertEq(campaignId, 1);
        
        ICrowdfundFactory.CampaignData memory campaign = factory.getCampaign(campaignId);
        assertEq(campaign.creator, creator);
        assertEq(campaign.fundingGoal, FUNDING_GOAL);
        assertEq(campaign.bonusRate, BONUS_RATE);
        assertEq(uint256(campaign.state), uint256(ICrowdfundFactory.CampaignState.Active));
    }

    function test_ContributeToCampaign() public {
        uint256 campaignId = _createTestCampaign();
        address campaignContract = factory.getCampaignContract(campaignId);
        
        vm.startPrank(backer1);
        uint256 contributionAmount = 2 ether;
        
        Campaign(payable(campaignContract)).contribute{value: contributionAmount}(0);
        vm.stopPrank();
        
        ICampaign.Contribution memory contribution = Campaign(payable(campaignContract)).getContribution(backer1);
        assertEq(contribution.amount, contributionAmount);
        assertEq(contribution.backer, backer1);
        
        (uint256 raised, uint256 goal,) = Campaign(payable(campaignContract)).getFundingProgress();
        assertEq(raised, contributionAmount);
        assertEq(goal, FUNDING_GOAL);
    }

    function test_SuccessfulCampaignSettlement() public {
        uint256 campaignId = _createTestCampaign();
        address campaignContract = factory.getCampaignContract(campaignId);
        Campaign campaign = Campaign(payable(campaignContract));
        
        // Multiple backers contribute enough to reach goal
        vm.prank(backer1);
        campaign.contribute{value: 6 ether}(0);
        
        vm.prank(backer2);
        campaign.contribute{value: 5 ether}(0);
        
        // Fast forward past deadline
        vm.warp(block.timestamp + DURATION + 1);
        
        // Settle the campaign
        campaign.settle();
        
        // Check final state
        assertEq(uint256(campaign.state()), uint256(ICrowdfundFactory.CampaignState.Successful));
        
        // Creator should be able to withdraw funds
        uint256 creatorBalanceBefore = creator.balance;
        vm.prank(creator);
        campaign.creatorWithdraw();
        
        uint256 creatorBalanceAfter = creator.balance;
        assertTrue(creatorBalanceAfter > creatorBalanceBefore);
    }

    function test_FailedCampaignWithRefundBonus() public {
        uint256 campaignId = _createTestCampaign();
        address campaignContract = factory.getCampaignContract(campaignId);
        Campaign campaign = Campaign(payable(campaignContract));
        
        // Contribute but not enough to reach goal
        vm.prank(backer1);
        campaign.contribute{value: 3 ether}(0);
        
        // Fast forward past deadline
        vm.warp(block.timestamp + DURATION + 1);
        
        // Settle the campaign
        campaign.settle();
        
        // Check final state
        assertEq(uint256(campaign.state()), uint256(ICrowdfundFactory.CampaignState.Failed));
        
        // Backer should be able to claim refund + bonus
        uint256 backerBalanceBefore = backer1.balance;
        
        vm.prank(backer1);
        campaign.claimRefundAndBonus();
        
        uint256 backerBalanceAfter = backer1.balance;
        
        // Should get back more than original contribution due to bonus
        assertTrue(backerBalanceAfter > backerBalanceBefore);
        assertTrue(backerBalanceAfter > backerBalanceBefore + 3 ether); // Original + bonus
    }

    function test_FundingRequestFlow() public {
        vm.startPrank(backer1);
        
        // Create funding request
        uint256 requestId = factory.createFundingRequest(
            "ipfs://QmRequestTest",
            FUNDING_GOAL,
            DURATION
        );
        
        // Commit to funding request
        factory.commitToFundingRequest{value: 5 ether}(requestId);
        vm.stopPrank();
        
        // Another backer commits
        vm.prank(backer2);
        factory.commitToFundingRequest{value: 3 ether}(requestId);
        
        // Creator accepts the request
        vm.startPrank(creator);
        
        ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](0);
        uint256 requiredBonusPool = 1 ether;
        
        uint256 campaignId = factory.acceptFundingRequest{value: requiredBonusPool}(
            requestId,
            METADATA_URI,
            DURATION,
            ICrowdfundFactory.BonusType.Proportional,
            BONUS_RATE,
            tiers
        );
        
        vm.stopPrank();
        
        // Check that request is matched
        ICrowdfundFactory.FundingRequest memory request = factory.getFundingRequest(requestId);
        assertEq(uint256(request.state), uint256(ICrowdfundFactory.RequestState.Matched));
        assertEq(request.linkedCampaignId, campaignId);
        
        // Note: Auto-contribution is disabled for now, so campaign starts with 0
        // Backers need to manually contribute to the created campaign
        ICrowdfundFactory.CampaignData memory campaign = factory.getCampaign(campaignId);
        assertEq(campaign.totalRaised, 0); // No auto-contribution yet
    }

    function test_ConditionalIntentExecution() public {
        uint256 campaignId = _createTestCampaign();
        
        vm.startPrank(backer1);
        
        // Create identity-based intent: fund if backer2 contributes at least 2 ETH
        uint256 intentId = intentManager.createIdentityIntent{value: 1 ether}(
            campaignId,
            backer2,
            2 ether
        );
        
        vm.stopPrank();
        
        // backer2 contributes enough to trigger the intent
        address campaignContract = factory.getCampaignContract(campaignId);
        vm.prank(backer2);
        Campaign(payable(campaignContract)).contribute{value: 3 ether}(0);
        
        // Execute the intent (this will contribute from the intent manager address)
        intentManager.executeIntent(intentId, campaignId);
        
        // Check that the intent manager's contribution was executed
        ICampaign.Contribution memory contribution = Campaign(payable(campaignContract)).getContribution(address(intentManager));
        assertEq(contribution.amount, 1 ether);
        
        // Check intent is marked as executed
        IConditionalIntentManager.ConditionalIntent memory intent = intentManager.getIntent(intentId);
        assertTrue(intent.executed);
    }

    function test_EarlyBirdBonus() public {
        vm.startPrank(creator);
        
        ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](0);
        uint256 requiredBonusPool = 2 ether;
        
        uint256 campaignId = factory.createCampaign{value: requiredBonusPool}(
            METADATA_URI,
            FUNDING_GOAL,
            DURATION,
            MIN_CONTRIBUTION,
            0,
            ICrowdfundFactory.BonusType.EarlyBird,
            BONUS_RATE,
            tiers
        );
        
        vm.stopPrank();
        
        address campaignContract = factory.getCampaignContract(campaignId);
        Campaign campaign = Campaign(payable(campaignContract));
        
        // Early contribution (within first half of campaign)
        vm.prank(backer1);
        campaign.contribute{value: 2 ether}(0);
        
        // Late contribution (in second half)
        vm.warp(block.timestamp + (DURATION / 2) + 1 days);
        vm.prank(backer2);
        campaign.contribute{value: 2 ether}(0);
        
        // Campaign fails
        vm.warp(block.timestamp + DURATION);
        campaign.settle();
        
        // Check bonus calculations
        (uint256 refund1, uint256 bonus1) = campaign.calculateRefundBonus(backer1);
        (uint256 refund2, uint256 bonus2) = campaign.calculateRefundBonus(backer2);
        
        assertEq(refund1, 2 ether);
        assertEq(refund2, 2 ether);
        assertTrue(bonus1 > bonus2); // Early bird should get higher bonus
    }

    function test_RevertInvalidCampaignCreation() public {
        vm.startPrank(creator);
        
        ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](0);
        
        // Should revert with zero funding goal
        vm.expectRevert("Goal must be positive");
        factory.createCampaign{value: 1 ether}(
            METADATA_URI,
            0, // Invalid goal
            DURATION,
            MIN_CONTRIBUTION,
            0,
            ICrowdfundFactory.BonusType.Proportional,
            BONUS_RATE,
            tiers
        );
        
        // Should revert with insufficient bonus pool
        vm.expectRevert("Insufficient bonus pool");
        factory.createCampaign{value: 0.01 ether}( // Too small bonus pool
            METADATA_URI,
            FUNDING_GOAL,
            DURATION,
            MIN_CONTRIBUTION,
            0,
            ICrowdfundFactory.BonusType.Proportional,
            BONUS_RATE,
            tiers
        );
        
        vm.stopPrank();
    }

    function test_RevertDoubleContribution() public {
        uint256 campaignId = _createTestCampaign();
        address campaignContract = factory.getCampaignContract(campaignId);
        
        vm.startPrank(backer1);
        
        // First contribution should succeed
        Campaign(payable(campaignContract)).contribute{value: 1 ether}(0);
        
        // Second contribution should revert
        vm.expectRevert("Already contributed");
        Campaign(payable(campaignContract)).contribute{value: 1 ether}(0);
        
        vm.stopPrank();
    }

    // Helper function to create a test campaign
    function _createTestCampaign() internal returns (uint256) {
        vm.startPrank(creator);
        
        ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](0);
        uint256 requiredBonusPool = 1 ether;
        
        uint256 campaignId = factory.createCampaign{value: requiredBonusPool}(
            METADATA_URI,
            FUNDING_GOAL,
            DURATION,
            MIN_CONTRIBUTION,
            0,
            ICrowdfundFactory.BonusType.Proportional,
            BONUS_RATE,
            tiers
        );
        
        vm.stopPrank();
        return campaignId;
    }
}