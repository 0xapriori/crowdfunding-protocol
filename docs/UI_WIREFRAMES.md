# 🎨 User Interface Wireframes & User Flows

## Overview
This document provides detailed wireframes and user flow diagrams for the Dominant Assurance Crowdfunding platform. These designs support both creator and backer journeys, with emphasis on clear value proposition communication and seamless Web3 integration.

---

## 🏠 Landing Page Wireframe

```
┌─────────────────────────────────────────────────────────────────┐
│                    CROWDFUND PLATFORM LOGO                     │
│                 [Connect Wallet] [Launch App]                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│              🚀 WELCOME TO RISK-FREE CROWDFUNDING              │
│                                                                 │
│    Traditional Crowdfunding: You lose money if projects fail   │
│         Our Platform: You ALWAYS profit or get rewards         │
│                                                                 │
│           [Start as Backer] [Launch Campaign]                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📊 HOW IT WORKS                                               │
│                                                                 │
│  ✅ Success: Get your chosen rewards                           │
│  ✅ Failure: Get contribution + bonus back                     │
│                                                                 │
│  Example: Contribute 1 ETH with 10% bonus rate                 │
│  • Success → Get rewards worth 1+ ETH                          │
│  • Failure → Get 1.1 ETH back (+10% profit)                   │
│                                                                 │
│                    [Learn More] [Try Demo]                     │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  🔥 FEATURED CAMPAIGNS                                          │
│                                                                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│  │ [IMG]   │ │ [IMG]   │ │ [IMG]   │ │ [IMG]   │              │
│  │ Title   │ │ Title   │ │ Title   │ │ Title   │              │
│  │ 8.5/10E │ │ 2.1/5E  │ │ 15/20E  │ │ 1.2/3E  │              │
│  │ 85%     │ │ 42%     │ │ 75%     │ │ 40%     │              │
│  │ 5d left │ │ 12d left│ │ 2d left │ │ 18d left│              │
│  │ 12% bon │ │ 15% bon │ │ 8% bon  │ │ 20% bon │              │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘              │
│                                                                 │
│                    [View All Campaigns]                        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📈 PLATFORM STATS                                             │
│                                                                 │
│  Total Raised: 2,456 ETH    Success Rate: 78%                 │
│  Active Campaigns: 124      Avg Bonus Rate: 12.5%             │
│  Total Backers: 5,670       Failed Campaign Profits: 342 ETH  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  FOOTER                                                         │
│  About | FAQ | Discord | Twitter | GitHub | Legal             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📋 Campaign Discovery Page

```
┌─────────────────────────────────────────────────────────────────┐
│  LOGO                    [Search...]          [Connect Wallet]  │
│                                                                 │
│  🏠 Home > Campaigns                                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  DISCOVER CAMPAIGNS                                             │
│                                                                 │
│  Filters:                                                       │
│  Category: [All ▼] Bonus Rate: [All ▼] Status: [Active ▼]     │
│  Funding: [All ▼] Time Left: [All ▼] Sort: [Recent ▼]         │
│                                                                 │
│  [Clear All]                                     Found: 47      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Campaign Image]     DeFi Trading Bot Platform             ││
│  │                      by @cryptodev                         ││
│  │ 📊 Progress: 8.5 / 10 ETH (85%) 🎯 5 days left            ││
│  │ 💰 Bonus: 12% proportional  👥 23 backers                 ││
│  │ ⚡ Success Probability: 92%                                ││
│  │                                                             ││
│  │ Revolutionary trading bot that analyzes market patterns... ││
│  │                                                             ││
│  │ [View Details] [Quick Contribute]           [❤️ Save]       ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Campaign Image]     Decentralized Note-Taking App         ││
│  │                      by @notemaster                        ││
│  │ 📊 Progress: 2.1 / 5 ETH (42%) 🎯 12 days left           ││
│  │ 💰 Bonus: 15% proportional  👥 8 backers                  ││
│  │ ⚡ Success Probability: 68%                                ││
│  │                                                             ││
│  │ Privacy-first note-taking with end-to-end encryption...    ││
│  │                                                             ││
│  │ [View Details] [Quick Contribute]           [❤️ Save]       ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        [Load More]                              │
│                     Page 1 of 12                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Campaign Details Page

```
┌─────────────────────────────────────────────────────────────────┐
│  LOGO                                           [Connect Wallet] │
│                                                                 │
│  🏠 Home > Campaigns > DeFi Trading Bot Platform               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────┐  DeFi Trading Bot Platform             │
│  │                     │  by @cryptodev                         │
│  │   [Hero Image]      │  🏷️ Category: DeFi Tools                │
│  │                     │  📅 Created: Jan 15, 2025               │
│  │                     │  🔗 Website: tradingbot.io               │
│  └─────────────────────┘                                        │
│                                                                 │
│  📊 FUNDING PROGRESS                                            │
│  ████████████████████████████████░░░ 85% Complete               │
│  8.5 ETH raised of 10 ETH goal                                 │
│                                                                 │
│  ⏰ Time Remaining: 5 days, 12 hours, 34 minutes               │
│  👥 Backers: 23 contributors                                   │
│  💰 Bonus Rate: 12% proportional                               │
│  ⚡ Success Probability: 92% (Platform Estimate)               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ⚡ QUICK CONTRIBUTE                                            │
│                                                                 │
│  Amount: [1.0] ETH                                             │
│                                                                 │
│  Your Outcome:                                                  │
│  ✅ If Succeeds: Get rewards worth ~1.2 ETH                   │
│  ✅ If Fails: Get 1.12 ETH back (+12% profit)                 │
│                                                                 │
│  Reward Tier (Optional):                                        │
│  ○ No rewards (0 ETH)                                          │
│  ● Basic Access (0.5+ ETH) - API access + docs                │
│  ○ Premium (1+ ETH) - Everything + priority support           │
│  ○ Pro (2+ ETH) - Everything + custom features                │
│                                                                 │
│  [📊 Advanced Options] [⚡ Use Intent]                         │
│                                                                 │
│              [CONTRIBUTE NOW - 1.0 ETH]                        │
│                                                                 │
│  🔒 You're contributing to: 0x1234...5678                     │
│  ⛽ Estimated gas: ~$2.50                                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📖 DESCRIPTION                                                 │
│                                                                 │
│  Revolutionary trading bot that analyzes market patterns using │
│  advanced ML algorithms. Built on Ethereum with cross-chain    │
│  support coming in Q2.                                         │
│                                                                 │
│  Key Features:                                                  │
│  • Real-time market analysis                                   │
│  • Automated portfolio rebalancing                             │
│  • Risk management tools                                       │
│  • Telegram alerts                                             │
│                                                                 │
│  Team:                                                          │
│  @cryptodev - 5 years DeFi experience, built 3 protocols      │
│  @mlexpert - PhD ML, ex-Google                                 │
│                                                                 │
│  [📋 Full Roadmap] [👥 Team Details] [🔗 GitHub]              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  💬 UPDATES & COMMENTS (12)                                    │
│                                                                 │
│  📌 Creator Update - 2 days ago                               │
│  "Beta testing is going great! 50+ users signed up..."        │
│                                                                 │
│  💬 @alice_eth - 3 days ago                                   │
│  "Love the UI mockups. When will Android app be ready?"       │
│    └─ @cryptodev replied: "Q2 2025 as planned"               │
│                                                                 │
│  💬 @bob_defi - 5 days ago                                    │
│  "Contributed 2 ETH! This looks promising."                   │
│                                                                 │
│                      [Load More Comments]                      │
│                                                                 │
│  [💬 Add Comment...]                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  🤖 ADVANCED CONTRIBUTION OPTIONS                              │
│                                                                 │
│  ⚡ Conditional Intents:                                       │
│  • Identity Intent: Wait for specific contributor              │
│  • Threshold Intent: Contribute when X ETH raised             │
│  • Bonus Intent: Contribute only if bonus rate ≥ Y%           │
│  • Category Intent: Auto-contribute to similar campaigns      │
│                                                                 │
│                      [Setup Intent]                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Campaign Creation Flow

### Step 1: Campaign Type Selection
```
┌─────────────────────────────────────────────────────────────────┐
│  CREATE NEW CAMPAIGN                                            │
│                                                                 │
│  What type of campaign do you want to create?                  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🎨 PROJECT CAMPAIGN                                        ││
│  │ Fund a specific project or product                         ││
│  │ • Set funding goal and timeline                            ││
│  │ • Offer rewards to backers                                 ││
│  │ • Best for: Apps, products, creative projects             ││
│  │                                        [Choose This] ─────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🎯 FUNDING REQUEST                                         ││
│  │ Request funding for existing campaign                      ││
│  │ • Support campaigns you believe in                        ││
│  │ • Add bonus incentives for backers                        ││
│  │ • Best for: Community-driven funding                      ││
│  │                                        [Choose This] ─────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│                          [← Back]                              │
└─────────────────────────────────────────────────────────────────┘
```

### Step 2: Basic Information
```
┌─────────────────────────────────────────────────────────────────┐
│  CREATE CAMPAIGN - BASIC INFO                    (Step 2 of 5)  │
│                                                                 │
│  Campaign Title *                                               │
│  [DeFi Trading Bot Platform                            ]       │
│                                                                 │
│  Short Description (160 chars) *                               │
│  [Revolutionary trading bot with ML algorithms          ]       │
│                                                                 │
│  Category *                                                     │
│  [DeFi Tools            ▼]                                     │
│                                                                 │
│  Hero Image *                                                   │
│  [📁 Upload Image] or [🔗 IPFS Hash]                          │
│  Recommended: 1200x600px, max 5MB                              │
│                                                                 │
│  Website (optional)                                             │
│  [https://tradingbot.io                            ]           │
│                                                                 │
│  Social Links (optional)                                        │
│  Twitter: [@tradingbot_io                          ]           │
│  Discord: [discord.gg/tradingbot                   ]           │
│  Telegram: [@tradingbot_official                   ]           │
│                                                                 │
│                    [← Back] [Continue →]                       │
└─────────────────────────────────────────────────────────────────┘
```

### Step 3: Funding Configuration
```
┌─────────────────────────────────────────────────────────────────┐
│  CREATE CAMPAIGN - FUNDING SETUP                 (Step 3 of 5)  │
│                                                                 │
│  Funding Goal *                                                 │
│  [10] ETH                                                       │
│  💡 Tip: Realistic goals have higher success rates             │
│                                                                 │
│  Campaign Duration *                                            │
│  [30] days                                                      │
│  💡 Recommended: 14-60 days                                     │
│                                                                 │
│  Bonus Type * ❓                                               │
│  ● Proportional (% of contribution)                            │
│  ○ Fixed (same amount for everyone)                            │
│  ○ Early Bird (higher bonus for early contributors)           │
│  ○ Tiered (decreasing bonus over time)                        │
│                                                                 │
│  Bonus Rate *                                                   │
│  [12] % of contribution amount                                  │
│  💡 Higher rates attract more backers but cost more            │
│                                                                 │
│  📊 BONUS POOL CALCULATION:                                    │
│  Expected bonus payout: ~1.2 ETH (if campaign fails)          │
│  Required deposit: 1.2 ETH                                     │
│  💰 You'll need to deposit 1.2 ETH as bonus guarantee          │
│                                                                 │
│  Auto-Contribution (optional) ❓                               │
│  [☑] Auto-contribute 2 ETH when campaign launches             │
│  💡 Shows confidence and jumpstarts funding                    │
│                                                                 │
│                    [← Back] [Continue →]                       │
└─────────────────────────────────────────────────────────────────┘
```

### Step 4: Rewards & Description
```
┌─────────────────────────────────────────────────────────────────┐
│  CREATE CAMPAIGN - REWARDS & CONTENT             (Step 4 of 5)  │
│                                                                 │
│  📝 Full Description *                                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Revolutionary trading bot that analyzes market patterns     ││
│  │ using advanced ML algorithms. Built on Ethereum with       ││
│  │ cross-chain support coming in Q2.                          ││
│  │                                                             ││
│  │ ## Key Features                                             ││
│  │ - Real-time market analysis                                 ││
│  │ - Automated portfolio rebalancing                           ││
│  │ [...]                                                       ││
│  └─────────────────────────────────────────────────────────────┘│
│  Supports Markdown. Images uploaded to IPFS automatically.     │
│                                                                 │
│  🎁 REWARD TIERS (Optional but recommended)                     │
│                                                                 │
│  Tier 1: Basic Access                                          │
│  Minimum: [0.5] ETH                                            │
│  Rewards: [API access + documentation              ]           │
│                                                                 │
│  Tier 2: Premium                                               │
│  Minimum: [1.0] ETH                                            │
│  Rewards: [Everything + priority support           ]           │
│                                                                 │
│  Tier 3: Pro                                                   │
│  Minimum: [2.0] ETH                                            │
│  Rewards: [Everything + custom features            ]           │
│                                                                 │
│  [+ Add Tier]                                                  │
│                                                                 │
│                    [← Back] [Continue →]                       │
└─────────────────────────────────────────────────────────────────┘
```

### Step 5: Review & Launch
```
┌─────────────────────────────────────────────────────────────────┐
│  CREATE CAMPAIGN - REVIEW & LAUNCH               (Step 5 of 5)  │
│                                                                 │
│  📋 CAMPAIGN SUMMARY                                            │
│                                                                 │
│  Title: DeFi Trading Bot Platform                              │
│  Goal: 10 ETH in 30 days                                       │
│  Bonus: 12% proportional (~1.2 ETH required deposit)           │
│  Auto-contribution: 2 ETH                                      │
│  Reward tiers: 3 tiers (0.5, 1.0, 2.0 ETH minimum)           │
│                                                                 │
│  💰 REQUIRED DEPOSITS:                                         │
│  • Bonus pool: 1.2 ETH                                        │
│  • Auto-contribution: 2.0 ETH                                 │
│  • Total required: 3.2 ETH                                    │
│                                                                 │
│  ⚠️ IMPORTANT NOTES:                                           │
│  • Campaign cannot be modified after launch                   │
│  • Bonus pool will be locked until campaign ends              │
│  • You can add updates and comments after launch              │
│  • Failed campaigns automatically refund with bonuses         │
│                                                                 │
│  ☑ I understand the terms and conditions                       │
│  ☑ I have sufficient funds for required deposits               │
│  ☑ All information provided is accurate                        │
│                                                                 │
│                    [← Back] [🚀 LAUNCH CAMPAIGN]               │
│                                                                 │
│  📱 After launch, you'll get your campaign URL to share!       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 💳 Wallet Connection Flow

### Step 1: Wallet Selection
```
┌─────────────────────────────────────────────────────────────────┐
│  🔗 CONNECT WALLET                                              │
│                                                                 │
│  Choose your preferred wallet to interact with campaigns:      │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🦊 MetaMask                                                ││
│  │ Most popular Ethereum wallet                               ││
│  │                                        [Connect] ──────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🌈 Rainbow                                                 ││
│  │ Beautiful and easy to use                                  ││
│  │                                        [Connect] ──────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ⚡ WalletConnect                                           ││
│  │ Connect with 200+ mobile wallets                           ││
│  │                                        [Connect] ──────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🏛️ Coinbase Wallet                                         ││
│  │ Self-custody wallet by Coinbase                            ││
│  │                                        [Connect] ──────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  🔒 We never store your private keys or seed phrases           │
│                                                                 │
│                             [Cancel]                           │
└─────────────────────────────────────────────────────────────────┘
```

### Step 2: Network Check
```
┌─────────────────────────────────────────────────────────────────┐
│  ⚠️ WRONG NETWORK DETECTED                                      │
│                                                                 │
│  You're currently connected to: Ethereum Mainnet              │
│  This app requires: Sepolia Testnet                            │
│                                                                 │
│  Please switch to Sepolia Testnet to continue.                 │
│                                                                 │
│  Network Details:                                               │
│  • Name: Sepolia                                               │
│  • Chain ID: 11155111                                          │
│  • RPC: https://eth-sepolia.g.alchemy.com/v2/...              │
│                                                                 │
│  [🔄 Switch Network] [📚 Learn How]                           │
│                                                                 │
│  💡 Need test ETH? Visit: sepoliafaucet.com                   │
└─────────────────────────────────────────────────────────────────┘
```

### Step 3: Successful Connection
```
┌─────────────────────────────────────────────────────────────────┐
│  ✅ WALLET CONNECTED SUCCESSFULLY                               │
│                                                                 │
│  Connected Address: 0xE4A1...663                               │
│  Network: Sepolia Testnet                                       │
│  Balance: 2.45 ETH                                             │
│                                                                 │
│  You're now ready to:                                          │
│  • Contribute to campaigns                                     │
│  • Create your own campaigns                                   │
│  • Set up conditional intents                                  │
│                                                                 │
│                        [Continue to App]                       │
│                                                                 │
│  📱 Bookmark this page for easy access!                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 User Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  LOGO    Dashboard    Campaigns    Create    [0xE4A1...663 ▼]  │
│                                                                 │
│  Welcome back! 👋                                             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📊 YOUR PORTFOLIO OVERVIEW                                     │
│                                                                 │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │ 💰 Total Invested│ │ 🎯 Success Rate │ │ 📈 Total ROI    │   │
│  │   12.3 ETH      │ │     78.5%       │ │    +18.7%       │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
│                                                                 │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │ 🚀 Active       │ │ ✅ Successful   │ │ ❌ Failed       │   │
│  │  5 campaigns    │ │  8 campaigns    │ │  2 campaigns    │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  🔥 ACTIVE CONTRIBUTIONS                                        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ DeFi Trading Bot      2.0 ETH    85% funded    5d left    ││
│  │ Your rewards: Premium Tier      Expected: Success (92%)    ││
│  │ If fails: Get 2.24 ETH back (+12% bonus)                  ││
│  │                                         [View] [Update]     ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Note-Taking App       0.8 ETH    42% funded    12d left   ││
│  │ Your rewards: Basic Tier        Expected: Uncertain (68%) ││
│  │ If fails: Get 0.92 ETH back (+15% bonus)                  ││
│  │                                         [View] [Update]     ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│                            [View All (5)]                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ⚡ CONDITIONAL INTENTS                                         │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Identity Intent: vitalik.eth                               ││
│  │ Trigger: If contributes ≥1 ETH to DeFi category           ││
│  │ Action: Auto-contribute 0.5 ETH                           ││
│  │ Status: ⏳ Waiting...                    [Edit] [Cancel]   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│                      [Create New Intent]                        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📈 RECENT ACTIVITY                                             │
│                                                                 │
│  • 2 hours ago: Contributed 0.5 ETH to "Gaming DAO Platform"  │
│  • 1 day ago: Campaign "AI Art Generator" succeeded! 🎉        │
│  • 3 days ago: Claimed rewards from "DeFi Analytics Tool"      │
│  • 5 days ago: Received 1.15 ETH bonus from failed campaign    │
│                                                                 │
│                           [View All Activity]                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🤖 Conditional Intent Setup Flow

### Step 1: Intent Type Selection
```
┌─────────────────────────────────────────────────────────────────┐
│  ⚡ CREATE CONDITIONAL INTENT                                   │
│                                                                 │
│  Choose the type of condition for automatic contribution:      │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 👤 IDENTITY INTENT                                         ││
│  │ Contribute when specific person backs campaign             ││
│  │ Example: "If vitalik.eth contributes ≥1 ETH"              ││
│  │                                        [Choose] ───────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 📊 THRESHOLD INTENT                                        ││
│  │ Contribute when funding reaches certain level              ││
│  │ Example: "When campaign reaches 50% funded"               ││
│  │                                        [Choose] ───────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 💰 BONUS INTENT                                            ││
│  │ Contribute when bonus rate meets criteria                 ││
│  │ Example: "Only if bonus rate ≥15%"                        ││
│  │                                        [Choose] ───────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🏷️ CATEGORY INTENT                                         ││
│  │ Auto-contribute to campaigns in specific category          ││
│  │ Example: "All DeFi campaigns with >10% bonus"             ││
│  │                                        [Choose] ───────────┤│
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│                             [← Back]                           │
└─────────────────────────────────────────────────────────────────┘
```

### Step 2: Identity Intent Configuration
```
┌─────────────────────────────────────────────────────────────────┐
│  ⚡ IDENTITY INTENT SETUP                                       │
│                                                                 │
│  Target Identity *                                              │
│  [vitalik.eth                                  ]               │
│  💡 Enter ENS name or wallet address                           │
│                                                                 │
│  Minimum Contribution Threshold *                               │
│  [1.0] ETH                                                     │
│  💡 Only trigger if they contribute at least this much         │
│                                                                 │
│  Your Auto-Contribution Amount *                                │
│  [0.5] ETH                                                     │
│                                                                 │
│  Target Campaigns                                               │
│  ● Any campaign they contribute to                             │
│  ○ Specific campaign: [Select campaign ▼]                     │
│  ○ Category filter: [DeFi Tools ▼]                            │
│                                                                 │
│  Additional Conditions (Optional)                               │
│  ☑ Only if campaign has >10% bonus rate                       │
│  ☐ Only if campaign is <50% funded                            │
│  ☐ Only if campaign has <7 days remaining                     │
│                                                                 │
│  📊 INTENT SUMMARY:                                            │
│  "When vitalik.eth contributes ≥1 ETH to any campaign with    │
│  >10% bonus rate, automatically contribute 0.5 ETH"           │
│                                                                 │
│  💰 Required Deposit: 0.5 ETH                                 │
│  (Held in escrow until intent triggers or you cancel)          │
│                                                                 │
│  ⚠️ This intent will remain active until triggered or canceled │
│                                                                 │
│                    [← Back] [🚀 Create Intent]                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📱 Mobile-Responsive Design Notes

### Mobile Campaign Card
```
┌─────────────────────────────────────────┐
│ [Campaign Image]                        │
│                                         │
│ DeFi Trading Bot Platform               │
│ by @cryptodev                           │
│                                         │
│ 📊 8.5/10 ETH (85%) 🎯 5d left         │
│ 💰 12% bonus 👥 23 backers              │
│ ⚡ Success: 92%                         │
│                                         │
│ Revolutionary trading bot that          │
│ analyzes market patterns...             │
│                                         │
│ [Quick Contribute] [Details]            │
└─────────────────────────────────────────┘
```

### Mobile Contribution Modal
```
┌─────────────────────────────────────────┐
│ ⚡ CONTRIBUTE                           │
│                                         │
│ Amount: [1.0] ETH                      │
│                                         │
│ Outcome:                                │
│ ✅ Success: ~1.2 ETH rewards           │
│ ✅ Fail: 1.12 ETH (+12%)               │
│                                         │
│ Rewards:                                │
│ ● Basic (0.5+ ETH)                     │
│ ○ Premium (1+ ETH)                     │
│                                         │
│ [CONTRIBUTE]                            │
│                                         │
│ ⛽ Gas: ~$2.50                         │
└─────────────────────────────────────────┘
```

---

## 🎯 Key UX Principles

### 1. **Value Proposition Clarity**
- Every page clearly shows the "always profit" benefit
- Use consistent language: "Success = rewards, Failure = bonus"
- Show concrete examples with actual ETH amounts

### 2. **Progressive Disclosure**
- Start with simple contribute flow
- Advanced options (intents, complex rewards) are opt-in
- Clear information hierarchy with expandable sections

### 3. **Trust Building**
- Show creator verification badges
- Display platform success rates prominently
- Include testimonials and success stories
- Show smart contract addresses for transparency

### 4. **Reduced Friction**
- One-click contribution for returning users
- Auto-fill common amounts (0.1, 0.5, 1.0 ETH)
- Persistent wallet connection
- Quick campaign browsing with filters

### 5. **Mobile-First Design**
- Touch-friendly buttons (min 44px)
- Swipeable campaign cards
- Collapsible sections to save space
- Thumb-reachable navigation

### 6. **Web3 Integration**
- Clear network switching prompts
- Gas estimation before transactions
- Transaction status tracking
- Fallback for failed transactions

### 7. **Data Visualization**
- Progress bars for funding status
- Charts for platform statistics
- Visual timeline for campaign duration
- Color-coded success probability indicators

---

## 🔄 User Flow Summary

### **Backer Journey:**
1. **Discovery** → Browse campaigns, filter by category/bonus
2. **Evaluation** → View details, check success probability
3. **Decision** → Calculate personal outcome (success vs failure)
4. **Contribution** → Connect wallet, contribute, get confirmation
5. **Tracking** → Monitor progress, receive updates
6. **Resolution** → Claim rewards or receive bonus refund

### **Creator Journey:**
1. **Planning** → Define project, set realistic goals
2. **Setup** → Fill campaign details, configure bonus strategy
3. **Deposit** → Fund bonus pool, optional auto-contribution
4. **Launch** → Campaign goes live, sharing begins
5. **Management** → Post updates, engage with community
6. **Resolution** → Deliver rewards or trigger refund process

### **Advanced User Journey:**
1. **Intent Setup** → Define conditional contribution rules
2. **Monitoring** → System watches for trigger conditions
3. **Execution** → Automatic contributions when conditions met
4. **Optimization** → Adjust intents based on results

This wireframe specification provides a complete foundation for frontend implementation, ensuring all user needs are addressed with clear, intuitive interfaces that communicate the platform's unique value proposition effectively.