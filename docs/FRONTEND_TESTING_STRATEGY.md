# 🧪 Frontend Testing Strategy

## Overview
Comprehensive testing strategy for the Dominant Assurance Crowdfunding platform frontend, ensuring reliability, security, and excellent user experience across all features and user flows.

---

## 🎯 Testing Philosophy

### Core Principles
1. **User-Centric Testing**: Tests mirror real user behavior and journeys
2. **Quality Gates**: Automated testing prevents regressions in CI/CD
3. **Web3 Reliability**: Special focus on blockchain interaction edge cases
4. **Performance Validation**: Ensure smooth UX under various network conditions
5. **Security First**: Validate all user inputs and transaction flows

### Testing Pyramid
```
                    ┌─────────────────┐
                    │   E2E Tests     │ ← 20% (Critical paths)
                    │   (Playwright)  │
                    └─────────────────┘
                  ┌─────────────────────┐
                  │ Integration Tests   │ ← 30% (Component interactions)
                  │ (React Testing Lib) │
                  └─────────────────────┘
                ┌───────────────────────────┐
                │      Unit Tests           │ ← 50% (Pure functions, hooks)
                │   (Vitest + Jest)         │
                └───────────────────────────┘
```

---

## 🛠️ Testing Tech Stack

### Core Testing Tools
```typescript
// package.json testing dependencies
{
  "devDependencies": {
    "@testing-library/react": "^13.4.0",
    "@testing-library/jest-dom": "^6.1.0",
    "@testing-library/user-event": "^14.5.0",
    "vitest": "^0.34.0",
    "jsdom": "^22.0.0",
    "playwright": "^1.40.0",
    "@playwright/test": "^1.40.0",
    "wagmi": "^1.4.0",
    "viem": "^1.18.0",
    "mockito": "^2.1.0",
    "msw": "^2.0.0"
  }
}
```

### Test Configuration
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        'src/contracts/abis/',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
  },
});
```

---

## 🔬 Unit Testing Strategy

### 1. Utility Function Tests

```typescript
// src/utils/__tests__/amounts.test.ts
import { describe, it, expect } from 'vitest';
import { parseEtherSafe, formatEtherSafe, formatCurrency } from '../amounts';
import { parseEther } from 'viem';

describe('Amount Utilities', () => {
  describe('parseEtherSafe', () => {
    it('should parse valid ether amounts', () => {
      expect(parseEtherSafe('1.0')).toBe(parseEther('1.0'));
      expect(parseEtherSafe('0.5')).toBe(parseEther('0.5'));
      expect(parseEtherSafe('10.123456')).toBe(parseEther('10.123456'));
    });

    it('should handle invalid inputs gracefully', () => {
      expect(parseEtherSafe('')).toBeNull();
      expect(parseEtherSafe('invalid')).toBeNull();
      expect(parseEtherSafe('-1')).toBeNull();
      expect(parseEtherSafe('NaN')).toBeNull();
    });

    it('should handle edge cases', () => {
      expect(parseEtherSafe('0')).toBe(0n);
      expect(parseEtherSafe('0.000000000000000001')).toBe(1n);
    });
  });

  describe('formatCurrency', () => {
    it('should format ether amounts with proper decimals', () => {
      expect(formatCurrency(parseEther('1.0'))).toBe('1');
      expect(formatCurrency(parseEther('1.5432'))).toBe('1.5432');
      expect(formatCurrency(parseEther('1000.123456789'))).toBe('1,000.1235');
    });
  });
});
```

### 2. Hook Testing

```typescript
// src/hooks/__tests__/useCampaigns.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useCampaigns } from '../useCampaigns';
import { createTestWrapper } from '../../test/utils';

const mockCampaigns = [
  {
    id: 1n,
    creator: '0x123...',
    metadataURI: 'ipfs://test',
    fundingGoal: parseEther('10'),
    raisedAmount: parseEther('5'),
    deadline: BigInt(Date.now() / 1000 + 86400),
    bonusType: 1,
    bonusRate: 1000n,
    isActive: true,
    campaignContract: '0x456...',
  },
];

// Mock contract functions
vi.mock('@/contracts/instances', () => ({
  getCrowdfundFactory: () => ({
    read: {
      campaignCounter: vi.fn().mockResolvedValue(1n),
      campaigns: vi.fn().mockResolvedValue(mockCampaigns[0]),
    },
  }),
}));

describe('useCampaigns Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch and return campaigns', async () => {
    const { result } = renderHook(() => useCampaigns(), {
      wrapper: createTestWrapper(),
    });

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.campaigns).toEqual([mockCampaigns[0]]);
  });

  it('should handle fetch errors gracefully', async () => {
    // Mock error
    vi.mocked(getCrowdfundFactory().read.campaignCounter).mockRejectedValue(
      new Error('Network error')
    );

    const { result } = renderHook(() => useCampaigns(), {
      wrapper: createTestWrapper(),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.campaigns).toEqual([]);
  });
});
```

### 3. State Store Testing

```typescript
// src/stores/__tests__/campaignStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useCampaignStore } from '../campaignStore';

describe('Campaign Store', () => {
  beforeEach(() => {
    // Reset store before each test
    useCampaignStore.setState({
      campaigns: new Map(),
      selectedCampaign: null,
      filters: {
        category: 'all',
        bonusRate: { min: 0, max: 100 },
        fundingStatus: 'all',
        timeRemaining: 'all',
        sortBy: 'recent',
      },
      searchQuery: '',
    });
  });

  it('should add campaigns correctly', () => {
    const campaign = mockCampaigns[0];
    
    useCampaignStore.getState().addCampaign(campaign);
    
    const state = useCampaignStore.getState();
    expect(state.campaigns.get('1')).toEqual(campaign);
  });

  it('should filter campaigns by category', () => {
    const defiCampaign = { ...mockCampaigns[0], metadata: { category: 'DeFi' } };
    const gamingCampaign = { ...mockCampaigns[0], id: 2n, metadata: { category: 'Gaming' } };
    
    useCampaignStore.getState().addCampaign(defiCampaign);
    useCampaignStore.getState().addCampaign(gamingCampaign);
    
    // Filter by DeFi
    useCampaignStore.getState().updateFilters({ category: 'DeFi' });
    
    const filtered = useCampaignStore.getState().filteredCampaigns;
    expect(filtered).toHaveLength(1);
    expect(filtered[0].metadata.category).toBe('DeFi');
  });

  it('should search campaigns by title', () => {
    const campaigns = [
      { ...mockCampaigns[0], metadata: { title: 'DeFi Trading Bot' } },
      { ...mockCampaigns[0], id: 2n, metadata: { title: 'Gaming Platform' } },
    ];
    
    campaigns.forEach(campaign => {
      useCampaignStore.getState().addCampaign(campaign);
    });
    
    useCampaignStore.getState().setSearchQuery('trading');
    
    const filtered = useCampaignStore.getState().filteredCampaigns;
    expect(filtered).toHaveLength(1);
    expect(filtered[0].metadata.title).toBe('DeFi Trading Bot');
  });
});
```

---

## 🧩 Integration Testing

### 1. Component Integration Tests

```typescript
// src/components/__tests__/CampaignCard.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CampaignCard } from '../CampaignCard';
import { createTestWrapper } from '../../test/utils';

const mockCampaign = {
  id: 1n,
  creator: '0x123...',
  metadata: {
    title: 'Test Campaign',
    description: 'Test description',
    category: 'DeFi',
  },
  fundingGoal: parseEther('10'),
  raisedAmount: parseEther('5'),
  deadline: BigInt(Date.now() / 1000 + 86400),
  bonusRate: 1000n,
  isActive: true,
};

describe('CampaignCard Component', () => {
  it('should render campaign information correctly', () => {
    render(
      <CampaignCard campaign={mockCampaign} />,
      { wrapper: createTestWrapper() }
    );

    expect(screen.getByText('Test Campaign')).toBeInTheDocument();
    expect(screen.getByText('5 / 10 ETH (50%)')).toBeInTheDocument();
    expect(screen.getByText('10% bonus')).toBeInTheDocument();
  });

  it('should handle contribute button click', async () => {
    const onContribute = vi.fn();
    
    render(
      <CampaignCard campaign={mockCampaign} onContribute={onContribute} />,
      { wrapper: createTestWrapper() }
    );

    const contributeButton = screen.getByRole('button', { name: /contribute/i });
    fireEvent.click(contributeButton);

    await waitFor(() => {
      expect(onContribute).toHaveBeenCalledWith(mockCampaign.id);
    });
  });

  it('should show correct progress percentage', () => {
    const campaign = {
      ...mockCampaign,
      raisedAmount: parseEther('7.5'),
    };

    render(
      <CampaignCard campaign={campaign} />,
      { wrapper: createTestWrapper() }
    );

    expect(screen.getByText('7.5 / 10 ETH (75%)')).toBeInTheDocument();
  });

  it('should disable contribute button for ended campaigns', () => {
    const endedCampaign = {
      ...mockCampaign,
      deadline: BigInt(Date.now() / 1000 - 86400), // Yesterday
    };

    render(
      <CampaignCard campaign={endedCampaign} />,
      { wrapper: createTestWrapper() }
    );

    const contributeButton = screen.getByRole('button', { name: /contribute/i });
    expect(contributeButton).toBeDisabled();
  });
});
```

### 2. Form Integration Tests

```typescript
// src/components/__tests__/CreateCampaignForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { CreateCampaignForm } from '../CreateCampaignForm';
import { createTestWrapper } from '../../test/utils';

const mockCreateCampaign = vi.fn();

vi.mock('@/hooks/useCreateCampaign', () => ({
  useCreateCampaign: () => ({
    createCampaign: mockCreateCampaign,
    isPending: false,
    isSuccess: false,
    error: null,
  }),
}));

describe('CreateCampaignForm', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all form fields', () => {
    render(<CreateCampaignForm />, { wrapper: createTestWrapper() });

    expect(screen.getByLabelText(/campaign title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/funding goal/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/bonus rate/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/deadline/i)).toBeInTheDocument();
  });

  it('should validate required fields', async () => {
    render(<CreateCampaignForm />, { wrapper: createTestWrapper() });

    const submitButton = screen.getByRole('button', { name: /create campaign/i });
    await user.click(submitButton);

    expect(screen.getByText(/campaign title is required/i)).toBeInTheDocument();
    expect(screen.getByText(/funding goal is required/i)).toBeInTheDocument();
  });

  it('should submit form with valid data', async () => {
    render(<CreateCampaignForm />, { wrapper: createTestWrapper() });

    await user.type(screen.getByLabelText(/campaign title/i), 'Test Campaign');
    await user.type(screen.getByLabelText(/funding goal/i), '10');
    await user.type(screen.getByLabelText(/bonus rate/i), '12');
    await user.type(screen.getByLabelText(/deadline/i), '30');

    const submitButton = screen.getByRole('button', { name: /create campaign/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockCreateCampaign).toHaveBeenCalledWith({
        title: 'Test Campaign',
        fundingGoal: parseEther('10'),
        bonusRate: 1200n, // 12% * 100
        deadline: expect.any(BigInt),
      });
    });
  });

  it('should calculate bonus pool correctly', async () => {
    render(<CreateCampaignForm />, { wrapper: createTestWrapper() });

    await user.type(screen.getByLabelText(/funding goal/i), '10');
    await user.type(screen.getByLabelText(/bonus rate/i), '15');

    // Should show calculated bonus pool
    expect(screen.getByText(/bonus pool required: ~1\.5 eth/i)).toBeInTheDocument();
  });
});
```

### 3. Web3 Integration Tests

```typescript
// src/hooks/__tests__/useContribute.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useContribute } from '../useContribute';
import { createTestWrapper } from '../../test/utils';

// Mock Wagmi hooks
vi.mock('wagmi', () => ({
  useWriteContract: () => ({
    writeContract: vi.fn().mockResolvedValue({ hash: '0xabc123' }),
    isPending: false,
    isSuccess: false,
    error: null,
  }),
}));

describe('useContribute Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should call writeContract with correct parameters', async () => {
    const { result } = renderHook(() => useContribute(), {
      wrapper: createTestWrapper(),
    });

    const campaignId = 1n;
    const amount = parseEther('1.0');
    const rewardTier = 1n;

    await result.current.contribute(campaignId, amount, rewardTier);

    // Verify contract interaction
    const { writeContract } = useWriteContract();
    expect(writeContract).toHaveBeenCalledWith({
      address: expect.any(String),
      abi: expect.any(Array),
      functionName: 'contribute',
      args: [rewardTier],
      value: amount,
    });
  });

  it('should handle contribution errors', async () => {
    const mockError = new Error('Insufficient funds');
    
    vi.mocked(useWriteContract().writeContract).mockRejectedValue(mockError);

    const { result } = renderHook(() => useContribute(), {
      wrapper: createTestWrapper(),
    });

    await expect(
      result.current.contribute(1n, parseEther('1.0'), 0n)
    ).rejects.toThrow('Insufficient funds');
  });
});
```

---

## 🎭 End-to-End Testing

### 1. E2E Test Setup

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html'], ['json', { outputFile: 'test-results.json' }]],
  
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],

  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
```

### 2. Critical User Journey Tests

```typescript
// e2e/campaign-lifecycle.spec.ts
import { test, expect } from '@playwright/test';
import { connectWallet, fundWallet } from './utils/web3-helpers';

test.describe('Campaign Lifecycle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await connectWallet(page);
  });

  test('should complete full campaign creation flow', async ({ page }) => {
    // Navigate to create campaign
    await page.click('text=Create Campaign');
    
    // Fill form
    await page.fill('[data-testid=campaign-title]', 'E2E Test Campaign');
    await page.fill('[data-testid=funding-goal]', '5');
    await page.fill('[data-testid=bonus-rate]', '10');
    await page.fill('[data-testid=campaign-description]', 'Test campaign description');
    
    // Upload image
    await page.setInputFiles('[data-testid=campaign-image]', './e2e/fixtures/test-image.jpg');
    
    // Set deadline (30 days from now)
    const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await page.fill('[data-testid=deadline]', futureDate.toISOString().split('T')[0]);
    
    // Review and submit
    await page.click('[data-testid=review-campaign]');
    await page.click('[data-testid=create-campaign-submit]');
    
    // Wait for transaction confirmation
    await expect(page.locator('[data-testid=success-message]')).toBeVisible();
    
    // Verify campaign appears in list
    await page.goto('/campaigns');
    await expect(page.locator('text=E2E Test Campaign')).toBeVisible();
  });

  test('should complete contribution flow', async ({ page }) => {
    // Navigate to an active campaign
    await page.goto('/campaigns');
    await page.click('[data-testid=campaign-card]:first-child');
    
    // Contribute
    await page.fill('[data-testid=contribution-amount]', '1.0');
    await page.click('[data-testid=contribute-button]');
    
    // Confirm transaction in wallet
    await page.click('[data-testid=confirm-transaction]');
    
    // Wait for success
    await expect(page.locator('[data-testid=contribution-success]')).toBeVisible();
    
    // Verify contribution appears in user dashboard
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid=active-contributions]')).toContainText('1');
  });

  test('should handle campaign settlement', async ({ page }) => {
    // Navigate to an ended campaign (mock scenario)
    await page.goto('/campaigns/ended-campaign');
    
    // Check if campaign reached goal
    const fundingText = await page.locator('[data-testid=funding-progress]').textContent();
    const isSuccessful = fundingText?.includes('100%');
    
    if (isSuccessful) {
      // Should show rewards claim
      await expect(page.locator('[data-testid=claim-rewards]')).toBeVisible();
    } else {
      // Should show refund claim
      await expect(page.locator('[data-testid=claim-refund]')).toBeVisible();
      
      // Claim refund
      await page.click('[data-testid=claim-refund]');
      await page.click('[data-testid=confirm-transaction]');
      
      await expect(page.locator('[data-testid=refund-success]')).toBeVisible();
    }
  });
});
```

### 3. Web3 Interaction Tests

```typescript
// e2e/web3-interactions.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Web3 Interactions', () => {
  test('should handle wallet connection', async ({ page }) => {
    await page.goto('/');
    
    // Click connect wallet
    await page.click('[data-testid=connect-wallet]');
    
    // Select MetaMask (mocked)
    await page.click('[data-testid=wallet-metamask]');
    
    // Mock wallet connection success
    await page.evaluate(() => {
      window.ethereum = {
        request: () => Promise.resolve(['0x123...']),
        on: () => {},
      };
    });
    
    // Verify connection status
    await expect(page.locator('[data-testid=wallet-address]')).toContainText('0x123');
  });

  test('should handle network switching', async ({ page }) => {
    await page.goto('/');
    await connectWallet(page);
    
    // Mock wrong network
    await page.evaluate(() => {
      window.ethereum.chainId = '0x1'; // Mainnet
    });
    
    // Should show network warning
    await expect(page.locator('[data-testid=wrong-network]')).toBeVisible();
    
    // Click switch network
    await page.click('[data-testid=switch-network]');
    
    // Mock network switch success
    await page.evaluate(() => {
      window.ethereum.chainId = '0xaa36a7'; // Sepolia
    });
    
    // Warning should disappear
    await expect(page.locator('[data-testid=wrong-network]')).not.toBeVisible();
  });

  test('should handle transaction failures gracefully', async ({ page }) => {
    await page.goto('/campaigns/test-campaign');
    await connectWallet(page);
    
    // Try to contribute
    await page.fill('[data-testid=contribution-amount]', '100'); // Unrealistic amount
    await page.click('[data-testid=contribute-button]');
    
    // Mock transaction failure
    await page.evaluate(() => {
      window.ethereum.request = () => Promise.reject(new Error('Insufficient funds'));
    });
    
    // Should show error message
    await expect(page.locator('[data-testid=error-message]')).toContainText('Insufficient funds');
  });
});
```

---

## 🎯 Visual Regression Testing

### 1. Visual Test Setup

```typescript
// e2e/visual.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Visual Regression Tests', () => {
  test('campaign cards should match design', async ({ page }) => {
    await page.goto('/campaigns');
    
    // Wait for campaigns to load
    await page.waitForSelector('[data-testid=campaign-card]');
    
    // Take screenshot of first campaign card
    const campaignCard = page.locator('[data-testid=campaign-card]').first();
    await expect(campaignCard).toHaveScreenshot('campaign-card.png');
  });

  test('create campaign form should match design', async ({ page }) => {
    await page.goto('/create');
    
    await expect(page).toHaveScreenshot('create-campaign-form.png');
  });

  test('dashboard should match design on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto('/dashboard');
    
    await expect(page).toHaveScreenshot('dashboard-mobile.png');
  });
});
```

---

## ⚡ Performance Testing

### 1. Performance Test Suite

```typescript
// e2e/performance.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Performance Tests', () => {
  test('homepage should load within performance budget', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000); // 3 seconds
    
    // Check Core Web Vitals
    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const vitals = {};
          
          entries.forEach((entry) => {
            if (entry.name === 'FCP') vitals.fcp = entry.value;
            if (entry.name === 'LCP') vitals.lcp = entry.value;
            if (entry.name === 'FID') vitals.fid = entry.value;
            if (entry.name === 'CLS') vitals.cls = entry.value;
          });
          
          resolve(vitals);
        }).observe({ type: 'navigation', buffered: true });
      });
    });
    
    // Validate Core Web Vitals
    expect(metrics.fcp).toBeLessThan(1800); // First Contentful Paint < 1.8s
    expect(metrics.lcp).toBeLessThan(2500); // Largest Contentful Paint < 2.5s
    expect(metrics.cls).toBeLessThan(0.1);  // Cumulative Layout Shift < 0.1
  });

  test('campaign list should handle 100+ campaigns efficiently', async ({ page }) => {
    // Mock API to return 100 campaigns
    await page.route('/api/campaigns*', (route) => {
      route.fulfill({
        status: 200,
        body: JSON.stringify({
          campaigns: Array.from({ length: 100 }, (_, i) => ({
            id: i + 1,
            title: `Campaign ${i + 1}`,
            // ... other campaign data
          }))
        }),
      });
    });
    
    const startTime = Date.now();
    await page.goto('/campaigns');
    
    // Wait for all campaigns to render
    await page.waitForSelector('[data-testid=campaign-card]:nth-child(20)');
    
    const renderTime = Date.now() - startTime;
    expect(renderTime).toBeLessThan(2000); // Should render 100 items < 2s
  });
});
```

---

## 🔐 Security Testing

### 1. Security Test Suite

```typescript
// e2e/security.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Security Tests', () => {
  test('should prevent XSS in campaign descriptions', async ({ page }) => {
    await page.goto('/create');
    
    // Try to inject script
    const maliciousScript = '<script>alert("XSS")</script>';
    await page.fill('[data-testid=campaign-description]', maliciousScript);
    
    // Submit form
    await page.click('[data-testid=create-campaign-submit]');
    
    // Navigate to campaign page
    await page.goto('/campaigns/test-campaign');
    
    // Script should be sanitized and not executed
    const description = await page.locator('[data-testid=campaign-description]').textContent();
    expect(description).not.toContain('<script>');
    expect(description).toContain('alert("XSS")'); // Text only, no execution
  });

  test('should validate wallet addresses properly', async ({ page }) => {
    await page.goto('/create-intent');
    
    // Try invalid wallet address
    await page.fill('[data-testid=target-address]', 'invalid-address');
    await page.click('[data-testid=submit-intent]');
    
    // Should show validation error
    await expect(page.locator('[data-testid=address-error]')).toBeVisible();
  });

  test('should handle large numbers safely', async ({ page }) => {
    await page.goto('/create');
    
    // Try unrealistic large funding goal
    await page.fill('[data-testid=funding-goal]', '999999999999999');
    await page.click('[data-testid=create-campaign-submit]');
    
    // Should show validation error or handle gracefully
    const error = page.locator('[data-testid=funding-goal-error]');
    await expect(error).toBeVisible();
  });
});
```

---

## 🏃‍♂️ Test Execution & CI/CD

### 1. Test Scripts

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:unit": "vitest run src/**/*.test.{ts,tsx}",
    "test:integration": "vitest run src/**/*.integration.test.{ts,tsx}",
    "test:e2e": "playwright test",
    "test:e2e:headed": "playwright test --headed",
    "test:visual": "playwright test --grep visual",
    "test:performance": "playwright test --grep performance",
    "test:all": "npm run test:unit && npm run test:integration && npm run test:e2e"
  }
}
```

### 2. GitHub Actions Workflow

```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: npm
      
      - run: npm ci
      - run: npm run test:coverage
      
      - uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info

  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: npm
      
      - run: npm ci
      - run: npx playwright install
      
      - run: npm run test:e2e
        env:
          CI: true
      
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/

  visual-tests:
    runs-on: ubuntu-latest
    if: github.event_name == 'pull_request'
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: npm
      
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:visual
```

---

## 📊 Test Reporting & Metrics

### 1. Coverage Configuration

```typescript
// vitest.config.ts coverage thresholds
coverage: {
  thresholds: {
    global: {
      branches: 80,
      functions: 85,
      lines: 85,
      statements: 85,
    },
    // Stricter thresholds for critical files
    './src/hooks/useContribute.ts': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95,
    },
    './src/utils/amounts.ts': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
}
```

### 2. Custom Test Reporters

```typescript
// test/reporters/slackReporter.ts
import { Reporter, TestResult } from 'vitest';

export class SlackReporter implements Reporter {
  onFinished(files: any[], errors: any[]) {
    const passed = files.filter(f => f.result.state === 'pass').length;
    const failed = files.filter(f => f.result.state === 'fail').length;
    
    if (failed > 0 && process.env.CI) {
      this.sendSlackNotification({
        text: `🚨 Tests Failed: ${failed} failed, ${passed} passed`,
        color: 'danger',
      });
    }
  }

  private async sendSlackNotification(message: any) {
    // Send to Slack webhook
  }
}
```

This comprehensive testing strategy ensures robust, reliable, and secure frontend functionality while maintaining excellent performance and user experience across all supported browsers and devices.