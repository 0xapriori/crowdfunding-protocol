import { render, screen } from '@testing-library/react'
import { CampaignCard } from '@/components/campaigns/CampaignCard'
import { CampaignData } from '@/types/contracts'

const mockCampaign: CampaignData = {
  id: 1n,
  creator: '0x1234567890123456789012345678901234567890',
  metadataURI: 'ipfs://test',
  fundingGoal: 10000000000000000000n, // 10 ETH
  raisedAmount: 7500000000000000000n, // 7.5 ETH
  deadline: BigInt(Math.floor(Date.now() / 1000) + 86400 * 7), // 1 week from now
  bonusType: 0,
  bonusRate: 1500n, // 15%
  minContribution: 100000000000000000n, // 0.1 ETH
  maxContribution: 0n,
  isActive: true,
  campaignContract: '0xabcdef1234567890123456789012345678901234',
  metadata: {
    title: 'Test Campaign',
    description: 'A test campaign for unit testing',
    category: 'DeFi',
  },
  progressPercent: 75,
  timeRemaining: 86400 * 7, // 1 week
  successProbability: 85,
}

describe('CampaignCard', () => {
  it('renders campaign title and description', () => {
    render(<CampaignCard campaign={mockCampaign} />)
    
    expect(screen.getByText('Test Campaign')).toBeInTheDocument()
    expect(screen.getByText('A test campaign for unit testing')).toBeInTheDocument()
  })

  it('displays correct funding progress', () => {
    render(<CampaignCard campaign={mockCampaign} />)
    
    expect(screen.getByText('75% funded')).toBeInTheDocument()
    expect(screen.getByText('7.5 / 10 ETH')).toBeInTheDocument()
  })

  it('shows bonus rate', () => {
    render(<CampaignCard campaign={mockCampaign} />)
    
    expect(screen.getByText('15% bonus')).toBeInTheDocument()
  })

  it('displays category', () => {
    render(<CampaignCard campaign={mockCampaign} />)
    
    expect(screen.getByText('DeFi')).toBeInTheDocument()
  })

  it('shows time remaining', () => {
    render(<CampaignCard campaign={mockCampaign} />)
    
    expect(screen.getByText(/7 days/)).toBeInTheDocument()
  })

  it('displays success probability', () => {
    render(<CampaignCard campaign={mockCampaign} />)
    
    expect(screen.getByText('85% success')).toBeInTheDocument()
  })
})