# Dominant Assurance Crowdfunding Protocol

A revolutionary crowdfunding platform built on Ethereum that eliminates the risk for backers. Users either receive rewards when campaigns succeed, or get bonus refunds when they fail - making every contribution profitable.

## 🌟 Key Features

### Risk-Free Crowdfunding
- **Always Profitable**: Backers either get rewards (success) or bonus refunds (failure)
- **Smart Contract Guaranteed**: Automated refund system with bonus payments
- **No-Loss Backing**: Revolutionary approach to crowdfunding risk management

### Advanced Automation
- **Conditional Intent System**: Set up automated contribution rules
- **Threshold-Based Actions**: Auto-contribute when campaigns hit funding targets
- **Time-Sensitive Rules**: Execute actions based on time remaining
- **Category Filtering**: Automatically back specific types of projects
- **Bonus Rate Optimization**: Only invest when bonus rates meet your criteria

### User-Friendly Interface
- **Campaign Discovery**: Browse and filter campaigns with advanced search
- **Portfolio Management**: Track investments, returns, and pending refunds
- **Real-Time Monitoring**: Live updates on campaign progress and outcomes
- **Multi-Wallet Support**: Connect with MetaMask, Coinbase Wallet, WalletConnect

## 🔗 Live Demo

**Frontend**: [https://0xapriori.github.io/crowdfunding-protocol/](https://0xapriori.github.io/crowdfunding-protocol/)

**Smart Contracts** (Sepolia Testnet):
- CampaignFactory: `0x79770c0d3163aF281593633d826ef58f78AB0313`
- IntentManager: `0xe839b61d3158a6109611C2Afb6463D2dCE6C6Eeb`

## 🏗️ Project Structure

```
crowdfunding-protocol/
├── contracts/              # Smart contracts (Foundry)
│   ├── src/                # Contract source code
│   ├── script/             # Deployment scripts
│   └── test/               # Contract tests
└── frontend/               # Next.js frontend application
    ├── src/                # Application source code
    ├── __tests__/          # Frontend tests
    └── public/             # Static assets
```

## Architecture

### Core Contracts

1. **CrowdfundFactory.sol** - Main factory for creating campaigns and managing funding requests
2. **Campaign.sol** - Individual campaign contract handling contributions and settlements
3. **ConditionalIntentManager.sol** - Advanced conditional contribution logic

### Key Concepts

- **Refund Bonuses**: Funded by campaign creators to make contributing the dominant strategy
- **Funding Requests**: Demand-side aggregation where backers can request specific projects
- **Conditional Intents**: Contribute only if certain conditions are met

## Testing

```bash
# Install dependencies
forge install

# Run tests
forge test --via-ir

# Run specific test
forge test --match-test test_CreateCampaign --via-ir
```

## Deployment

### Prerequisites

1. Install [Foundry](https://getfoundry.sh/)
2. Get Sepolia ETH from [faucet](https://sepoliafaucet.com/)
3. Get [Alchemy](https://www.alchemy.com/) RPC URL
4. Get [Etherscan](https://etherscan.io/) API key

### Deploy to Sepolia

1. Copy environment template:
   ```bash
   cp .env.example .env
   ```

2. Fill in your values in `.env`:
   ```
   SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
   ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY
   PRIVATE_KEY=your_private_key_here
   ```

3. Deploy contracts:
   ```bash
   source .env
   forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC_URL --broadcast --via-ir
   ```

4. Verify contracts:
   ```bash
   forge verify-contract CONTRACT_ADDRESS src/CrowdfundFactory.sol:CrowdfundFactory --chain sepolia --via-ir
   forge verify-contract CONTRACT_ADDRESS src/ConditionalIntentManager.sol:ConditionalIntentManager --chain sepolia --via-ir
   ```

## Usage Examples

### Create a Campaign

```solidity
// 1. Prepare reward tiers
RewardTier[] memory tiers = new RewardTier[](1);
tiers[0] = RewardTier({
    minContribution: 1 ether,
    maxBackers: 100,
    currentBackers: 0,
    rewardDescription: "Early Supporter NFT"
});

// 2. Create campaign with bonus pool
uint256 campaignId = factory.createCampaign{value: 2 ether}(
    "ipfs://QmMetadata",
    10 ether,        // funding goal
    30 days,         // duration
    0.1 ether,       // min contribution
    0,               // no max contribution
    BonusType.Proportional,
    1000,            // 10% bonus rate
    tiers
);
```

### Contribute to Campaign

```solidity
address campaignContract = factory.getCampaignContract(campaignId);
Campaign(payable(campaignContract)).contribute{value: 1 ether}(0);
```

### Create Conditional Intent

```solidity
// Fund campaign only if specific address contributes at least 2 ETH
uint256 intentId = intentManager.createIdentityIntent{value: 1 ether}(
    campaignId,
    targetAddress,
    2 ether
);
```

## Security Considerations

- All contracts use OpenZeppelin's ReentrancyGuard
- Pull-over-push pattern for withdrawals
- Comprehensive access controls
- Extensive test coverage

## Protocol Parameters (Testnet)

- Protocol Fee: 2.5%
- Min Campaign Duration: 1 day
- Max Campaign Duration: 90 days
- Min Bonus Rate: 1%
- Max Bonus Rate: 20%

## Frontend Integration

The contracts expose comprehensive view functions for frontend integration:

```solidity
// Get campaign details
CampaignData memory campaign = factory.getCampaign(campaignId);

// Get contribution details
Contribution memory contribution = Campaign(campaignAddr).getContribution(backer);

// Calculate potential refund + bonus
(uint256 refund, uint256 bonus) = Campaign(campaignAddr).calculateRefundBonus(backer);
```

## Contributing

This project implements the research from:
- Tabarrok (1998) - "The Private Provision of Public Goods via Dominant Assurance Contracts"
- Cason, Tabarrok, Zubrickas (2019) - "Dominant Assurance Contracts for Public Good Provision"

## License

MIT License