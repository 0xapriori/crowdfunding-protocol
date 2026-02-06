// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./interfaces/ICampaign.sol";
import "./interfaces/ICrowdfundFactory.sol";

contract Campaign is ICampaign, ReentrancyGuard, Ownable {
    uint256 public constant MIN_DURATION = 1 days;
    uint256 public constant MAX_DURATION = 90 days;
    uint256 public constant PROTOCOL_FEE_BPS = 250; // 2.5%

    uint256 public campaignId;
    address public creator;
    string public metadataURI;
    uint256 public fundingGoal;
    uint256 public deadline;
    uint256 public minContribution;
    uint256 public maxContribution;
    
    ICrowdfundFactory.BonusType public bonusType;
    uint256 public bonusPool;
    uint256 public bonusRate;
    uint256 public earlyBirdDeadline;
    uint256 public earlyBirdMultiplier;
    
    ICrowdfundFactory.CampaignState public state;
    uint256 public totalRaised;
    uint256 public backerCount;
    
    ICrowdfundFactory.RewardTier[] public rewardTiers;
    
    mapping(address => Contribution) public contributions;
    address[] public backers;
    
    uint256 public protocolFeeBalance;
    uint256 public creatorBalance;

    modifier onlyCreator() {
        require(msg.sender == creator, "Not creator");
        _;
    }

    modifier onlyActive() {
        require(state == ICrowdfundFactory.CampaignState.Active, "Not active");
        _;
    }

    modifier afterDeadline() {
        require(block.timestamp >= deadline, "Not ended");
        _;
    }

    constructor(
        uint256 _campaignId,
        address _creator,
        string memory _metadataURI,
        uint256 _fundingGoal,
        uint256 _durationSeconds,
        uint256 _minContribution,
        uint256 _maxContribution,
        ICrowdfundFactory.BonusType _bonusType,
        uint256 _bonusRate,
        ICrowdfundFactory.RewardTier[] memory _rewardTiers
    ) payable Ownable(_creator) {
        require(_fundingGoal > 0, "Goal must be positive");
        require(_durationSeconds >= MIN_DURATION, "Duration too short");
        require(_durationSeconds <= MAX_DURATION, "Duration too long");
        
        campaignId = _campaignId;
        creator = _creator;
        metadataURI = _metadataURI;
        fundingGoal = _fundingGoal;
        deadline = block.timestamp + _durationSeconds;
        minContribution = _minContribution;
        maxContribution = _maxContribution;
        bonusType = _bonusType;
        bonusRate = _bonusRate;
        bonusPool = msg.value;
        state = ICrowdfundFactory.CampaignState.Active;
        
        // Set early bird parameters
        if (_bonusType == ICrowdfundFactory.BonusType.EarlyBird) {
            earlyBirdDeadline = block.timestamp + (_durationSeconds / 2);
            earlyBirdMultiplier = 150; // 1.5x multiplier
        }
        
        // Store reward tiers
        for (uint i = 0; i < _rewardTiers.length; i++) {
            rewardTiers.push(_rewardTiers[i]);
        }
    }

    function contribute(uint256 rewardTierId) external payable nonReentrant onlyActive {
        require(block.timestamp < deadline, "Campaign ended");
        require(msg.value >= minContribution, "Below minimum");
        require(maxContribution == 0 || msg.value <= maxContribution, "Above maximum");
        require(contributions[msg.sender].amount == 0, "Already contributed");

        // Check reward tier availability
        if (rewardTierId > 0 && rewardTierId <= rewardTiers.length) {
            ICrowdfundFactory.RewardTier storage tier = rewardTiers[rewardTierId - 1];
            require(msg.value >= tier.minContribution, "Below tier minimum");
            require(
                tier.maxBackers == 0 || tier.currentBackers < tier.maxBackers,
                "Tier full"
            );
            tier.currentBackers++;
        }

        // Record contribution
        contributions[msg.sender] = Contribution({
            backer: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp,
            rewardTierId: rewardTierId,
            refundClaimed: false,
            isConditional: false,
            conditionHash: bytes32(0)
        });

        backers.push(msg.sender);
        totalRaised += msg.value;
        backerCount++;

        emit ContributionReceived(msg.sender, msg.value, rewardTierId);
    }

    function contributeConditional(
        uint256 rewardTierId,
        IntentType intentType,
        bytes calldata conditionData
    ) external payable nonReentrant onlyActive {
        require(block.timestamp < deadline, "Campaign ended");
        require(msg.value >= minContribution, "Below minimum");
        require(maxContribution == 0 || msg.value <= maxContribution, "Above maximum");
        require(contributions[msg.sender].amount == 0, "Already contributed");

        bytes32 conditionHash = keccak256(abi.encodePacked(intentType, conditionData));

        contributions[msg.sender] = Contribution({
            backer: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp,
            rewardTierId: rewardTierId,
            refundClaimed: false,
            isConditional: true,
            conditionHash: conditionHash
        });

        backers.push(msg.sender);
        totalRaised += msg.value;
        backerCount++;

        emit ContributionReceived(msg.sender, msg.value, rewardTierId);
    }

    function settle() external nonReentrant afterDeadline {
        require(state == ICrowdfundFactory.CampaignState.Active, "Already settled");

        if (totalRaised >= fundingGoal) {
            state = ICrowdfundFactory.CampaignState.Successful;
            
            // Calculate protocol fee
            uint256 fee = (totalRaised * PROTOCOL_FEE_BPS) / 10000;
            uint256 creatorAmount = totalRaised - fee;
            
            // Set balances for withdrawal
            creatorBalance = creatorAmount + bonusPool; // Return unused bonus pool
            protocolFeeBalance = fee;
        } else {
            state = ICrowdfundFactory.CampaignState.Failed;
            // Bonus pool stays in contract for backer claims
        }

        emit CampaignSettled(state, totalRaised);
    }

    function calculateRefundBonus(address backer) 
        external 
        view 
        returns (uint256 refund, uint256 bonus) 
    {
        require(state == ICrowdfundFactory.CampaignState.Failed, "Campaign not failed");
        
        Contribution storage contrib = contributions[backer];
        require(contrib.amount > 0, "No contribution");
        
        refund = contrib.amount;
        
        if (bonusType == ICrowdfundFactory.BonusType.Fixed) {
            bonus = bonusPool / backerCount;
            
        } else if (bonusType == ICrowdfundFactory.BonusType.Proportional) {
            bonus = (contrib.amount * bonusRate) / 10000;
            uint256 maxBonus = (bonusPool * contrib.amount) / totalRaised;
            bonus = bonus > maxBonus ? maxBonus : bonus;
            
        } else if (bonusType == ICrowdfundFactory.BonusType.EarlyBird) {
            uint256 baseBonus = (contrib.amount * bonusRate) / 10000;
            if (contrib.timestamp <= earlyBirdDeadline) {
                bonus = (baseBonus * earlyBirdMultiplier) / 100;
            } else {
                bonus = baseBonus;
            }
            
        } else if (bonusType == ICrowdfundFactory.BonusType.Tiered) {
            bonus = _calculateTieredBonus(contrib);
        }
        
        return (refund, bonus);
    }

    function claimRefundAndBonus() external nonReentrant {
        require(state == ICrowdfundFactory.CampaignState.Failed, "Campaign not failed");
        
        Contribution storage contrib = contributions[msg.sender];
        require(contrib.amount > 0, "No contribution");
        require(!contrib.refundClaimed, "Already claimed");

        (uint256 refund, uint256 bonus) = this.calculateRefundBonus(msg.sender);
        contrib.refundClaimed = true;

        uint256 total = refund + bonus;
        (bool success, ) = msg.sender.call{value: total}("");
        require(success, "Transfer failed");

        emit RefundClaimed(msg.sender, refund, bonus);
    }

    function creatorWithdraw() external nonReentrant onlyCreator {
        require(state == ICrowdfundFactory.CampaignState.Successful, "Campaign not successful");
        require(creatorBalance > 0, "No funds available");

        uint256 amount = creatorBalance;
        creatorBalance = 0;

        (bool success, ) = creator.call{value: amount}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(creator, amount);
    }

    function cancel() external onlyCreator {
        require(state == ICrowdfundFactory.CampaignState.Active, "Not active");
        require(totalRaised == 0, "Has contributions");
        
        state = ICrowdfundFactory.CampaignState.Cancelled;
        
        // Return bonus pool to creator
        if (bonusPool > 0) {
            uint256 amount = bonusPool;
            bonusPool = 0;
            (bool success, ) = creator.call{value: amount}("");
            require(success, "Transfer failed");
        }
    }

    function updateMetadata(string calldata newURI) external onlyCreator {
        metadataURI = newURI;
    }

    function getContribution(address backer) external view returns (Contribution memory) {
        return contributions[backer];
    }

    function getTimeRemaining() external view returns (uint256) {
        if (block.timestamp >= deadline) return 0;
        return deadline - block.timestamp;
    }

    function getFundingProgress() 
        external 
        view 
        returns (uint256 raised, uint256 goal, uint256 percentage) 
    {
        raised = totalRaised;
        goal = fundingGoal;
        percentage = goal > 0 ? (raised * 100) / goal : 0;
    }

    function getRewardTiers() external view returns (ICrowdfundFactory.RewardTier[] memory) {
        return rewardTiers;
    }

    function _calculateTieredBonus(Contribution storage contrib) internal view returns (uint256) {
        // Tiered bonus: higher bonus rate for early contributions
        uint256 timeElapsed = contrib.timestamp - (deadline - 90 days); // Assuming 90 day duration
        uint256 totalDuration = 90 days;
        
        if (timeElapsed <= totalDuration / 4) {
            // First 25%: 20% bonus
            return (contrib.amount * 2000) / 10000;
        } else if (timeElapsed <= totalDuration / 2) {
            // Next 25%: 15% bonus
            return (contrib.amount * 1500) / 10000;
        } else if (timeElapsed <= (3 * totalDuration) / 4) {
            // Next 25%: 10% bonus
            return (contrib.amount * 1000) / 10000;
        } else {
            // Last 25%: 5% bonus
            return (contrib.amount * 500) / 10000;
        }
    }
}