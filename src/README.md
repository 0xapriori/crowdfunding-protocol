# Crowdfunding Protocol Smart Contracts

A decentralized crowdfunding protocol built on Ethereum that enables flexible campaign creation with advanced bonus mechanisms, reward tiers, and conditional contributions through an intent-based system.

## Architecture Overview

The protocol consists of three main smart contracts:

### 1. CrowdfundFactory.sol
The central factory contract that manages campaign and funding request creation.

**Key Features:**
- Campaign creation with configurable parameters
- Funding request system for matching creators with backers
- Protocol fee management (2.5%)
- Support for multiple bonus types

**Core Functions:**
- `createCampaign()` - Creates new crowdfunding campaigns
- `createFundingRequest()` - Allows users to create funding requests
- `acceptFundingRequest()` - Enables creators to accept and fulfill funding requests
- `getCampaign()` - Retrieves campaign data with real-time updates

### 2. Campaign.sol
Individual campaign contracts deployed for each crowdfunding project.

**Key Features:**
- Secure contribution handling with reentrancy protection
- Multiple bonus mechanisms (Fixed, Proportional, Early Bird, Tiered)
- Reward tier management with limited availability
- Conditional contribution support
- Automatic settlement and refund mechanisms

**Core Functions:**
- `contribute()` - Standard contribution function
- `contributeConditional()` - Creates conditional contributions based on intents
- `settle()` - Finalizes campaign after deadline
- `claimRefundAndBonus()` - Claims refunds with bonuses for failed campaigns
- `creatorWithdraw()` - Allows creators to withdraw funds from successful campaigns

### 3. ConditionalIntentManager.sol
Advanced intent-based contribution system for conditional backing.

**Key Features:**
- Identity-based intents (contribute if specific address backs)
- Threshold-based intents (contribute if funding reaches X% within Y time)
- Category-based intents (contribute to campaigns in specific categories)
- Bonus-based intents (contribute only if minimum bonus rate offered)

**Core Functions:**
- `createIdentityIntent()` - Creates intent based on target address contribution
- `createThresholdIntent()` - Creates intent based on funding thresholds
- `createCategoryIntent()` - Creates intent for specific campaign categories
- `createBonusIntent()` - Creates intent based on minimum bonus rates
- `executeIntent()` - Executes intent when conditions are met

## Campaign Lifecycle

### 1. Campaign Creation
```solidity
// Creator deploys campaign through factory
uint256 campaignId = factory.createCampaign{value: bonusPool}(
    metadataURI,
    fundingGoal,
    durationSeconds,
    minContribution,
    maxContribution,
    bonusType,
    bonusRate,
    rewardTiers
);
```

### 2. Funding Phase
- Backers contribute using `contribute()` or `contributeConditional()`
- Reward tiers are allocated on first-come-first-served basis
- Conditional intents can be created and executed automatically

### 3. Campaign Settlement
- After deadline, anyone can call `settle()` to finalize the campaign
- **Successful campaigns**: Creators can withdraw funds minus protocol fee
- **Failed campaigns**: Backers can claim refunds plus bonuses

### 4. Post-Campaign
- **Success**: Creator withdraws funds, backers receive rewards
- **Failure**: Backers receive full refunds plus failure bonuses

## Bonus Mechanisms

### 1. Fixed Bonus (`BonusType.Fixed`)
Equal bonus distributed among all backers if campaign fails.
- Formula: `bonus = bonusPool / backerCount`

### 2. Proportional Bonus (`BonusType.Proportional`) 
Bonus proportional to contribution amount.
- Formula: `bonus = min((contribution * bonusRate) / 10000, (bonusPool * contribution) / totalRaised)`

### 3. Early Bird Bonus (`BonusType.EarlyBird`)
Higher bonuses for early contributors (first 50% of campaign duration).
- Early contributors: `bonus = (baseBonus * 1.5)`
- Late contributors: `bonus = baseBonus`

### 4. Tiered Bonus (`BonusType.Tiered`)
Decreasing bonus rates over campaign duration:
- First 25%: 20% bonus
- Second 25%: 15% bonus  
- Third 25%: 10% bonus
- Final 25%: 5% bonus

## Reward Tiers

Campaigns can define multiple reward tiers with:
- Minimum contribution amount
- Maximum number of backers
- Reward description (stored off-chain via metadata)

```solidity
struct RewardTier {
    uint256 minContribution;    // Minimum ETH required
    uint256 maxBackers;        // Maximum supporters (0 = unlimited)
    uint256 currentBackers;    // Current number of supporters
    string rewardDescription;  // Description of reward
}
```

## Conditional Intents

The protocol supports sophisticated conditional backing through the ConditionalIntentManager:

### Intent Types

1. **Identity-Based**: "Contribute if address X backs with minimum Y ETH"
2. **Threshold-Based**: "Contribute if campaign reaches X% funding within Y seconds"  
3. **Category-Based**: "Contribute to any campaign in category X"
4. **Bonus-Based**: "Contribute only if minimum bonus rate is X%"

### Intent Execution
- Intents escrow funds until conditions are met
- Can be executed manually or automatically
- Failed conditions result in fund return to intent creator

## Security Features

- **Reentrancy Protection**: All external calls protected with OpenZeppelin's ReentrancyGuard
- **Access Control**: Campaign creators have exclusive access to creator functions
- **Input Validation**: Comprehensive checks on all parameters
- **Time-based Logic**: Proper handling of deadlines and time-sensitive operations
- **Safe Math**: Built-in Solidity 0.8+ overflow protection

## Economic Model

### Protocol Fees
- **Rate**: 2.5% (250 basis points) of successful campaign funds
- **Collection**: Automatically deducted during campaign settlement
- **Withdrawal**: Protocol owner can withdraw accumulated fees

### Bonus Pool Requirements
Creators must provide adequate bonus pools based on campaign parameters:
- **Fixed**: 1000 × 0.01 ETH (assumes max 1000 backers)
- **Proportional/Early Bird**: `(fundingGoal × bonusRate) / 10000`
- **Tiered**: `(fundingGoal × 20%) / 100` (highest tier rate)

## Gas Optimization

- **Minimal Storage**: Campaign data stored efficiently
- **Batch Operations**: Intent manager supports batch execution
- **View Functions**: Extensive read-only functions for off-chain integration
- **Event Logging**: Comprehensive events for indexing and monitoring

## Integration Examples

### Creating a Basic Campaign
```solidity
ICrowdfundFactory.RewardTier[] memory tiers = new ICrowdfundFactory.RewardTier[](1);
tiers[0] = ICrowdfundFactory.RewardTier({
    minContribution: 0.1 ether,
    maxBackers: 100,
    currentBackers: 0,
    rewardDescription: "Early Supporter Badge"
});

uint256 campaignId = factory.createCampaign{value: 1 ether}(
    "ipfs://QmMetadataHash",
    10 ether,                // 10 ETH goal
    30 days,                 // 30 day duration
    0.01 ether,              // 0.01 ETH minimum
    0,                       // No maximum
    ICrowdfundFactory.BonusType.Proportional,
    1000,                    // 10% bonus rate
    tiers
);
```

### Creating an Intent
```solidity
// Contribute if a specific influencer backs the campaign
uint256 intentId = intentManager.createIdentityIntent{value: 1 ether}(
    campaignId,
    influencerAddress,
    0.5 ether  // Minimum influencer contribution
);
```

## Contract Addresses

The protocol is deployed with the following contracts:
- `CrowdfundFactory`: Main factory contract
- `ConditionalIntentManager`: Intent management system
- `Campaign`: Individual campaign contracts (deployed per campaign)

## Testing

The repository includes comprehensive test suites covering:
- Campaign creation and lifecycle
- All bonus mechanisms
- Conditional intent scenarios
- Edge cases and security scenarios
- Gas optimization verification

## Development

Built with:
- **Solidity**: ^0.8.24
- **OpenZeppelin**: Security and utility contracts
- **Forge**: Testing and deployment framework

## Security Audits

⚠️ **Note**: This protocol has not undergone professional security audits. Use in production at your own risk. Recommended security practices:

1. Conduct thorough testing on testnets
2. Perform professional security audits before mainnet deployment
3. Consider implementing additional access controls for production use
4. Monitor for unusual activity and implement circuit breakers if needed

## License

MIT License - See LICENSE file for details