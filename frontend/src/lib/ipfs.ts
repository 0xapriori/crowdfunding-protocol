import { CampaignMetadata } from '@/types/contracts';
import { IPFS_CONFIG } from './config';

// IPFS service for uploading and fetching metadata
export const ipfsService = {
  async uploadMetadata(metadata: CampaignMetadata): Promise<string> {
    try {
      // For now, we'll simulate IPFS upload
      // In production, this would integrate with Pinata or similar service
      const mockHash = `Qm${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
      
      // Store in localStorage for demo purposes
      localStorage.setItem(`ipfs:${mockHash}`, JSON.stringify(metadata));
      
      return `ipfs://${mockHash}`;
    } catch (error) {
      console.error('Failed to upload metadata to IPFS:', error);
      throw new Error('Failed to upload metadata');
    }
  },

  async fetchMetadata(uri: string): Promise<CampaignMetadata | null> {
    try {
      const hash = uri.replace('ipfs://', '');
      
      // Try localStorage first (for demo)
      const stored = localStorage.getItem(`ipfs:${hash}`);
      if (stored) {
        return JSON.parse(stored);
      }

      // Fallback to IPFS gateways
      const gateways = [
        IPFS_CONFIG.pinataGateway,
        IPFS_CONFIG.ipfsGateway,
        'https://cloudflare-ipfs.com/ipfs/',
        'https://gateway.ipfs.io/ipfs/',
      ];

      for (const gateway of gateways) {
        try {
          const response = await fetch(`${gateway}${hash}`, {
            signal: AbortSignal.timeout(5000), // 5 second timeout
          });
          
          if (response.ok) {
            return await response.json();
          }
        } catch {
          // Continue to next gateway
        }
      }

      throw new Error('Failed to fetch from all gateways');
    } catch (error) {
      console.error('Failed to fetch metadata from IPFS:', error);
      return null;
    }
  },

  async uploadImage(file: File): Promise<string> {
    try {
      // Validate file
      if (!file.type.startsWith('image/')) {
        throw new Error('Only image files are allowed');
      }
      
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        throw new Error('File size must be less than 5MB');
      }

      // For demo, convert to data URL and store locally
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const mockHash = `Qm${Math.random().toString(36).substring(2, 15)}img`;
      localStorage.setItem(`ipfs:${mockHash}`, dataUrl);

      return `ipfs://${mockHash}`;
    } catch (error) {
      console.error('Failed to upload image to IPFS:', error);
      throw error;
    }
  },

  async fetchImage(uri: string): Promise<string> {
    try {
      const hash = uri.replace('ipfs://', '');
      
      // Check localStorage first (for demo)
      const stored = localStorage.getItem(`ipfs:${hash}`);
      if (stored && stored.startsWith('data:')) {
        return stored;
      }

      // Use IPFS gateway
      return `${IPFS_CONFIG.pinataGateway}${hash}`;
    } catch (error) {
      console.error('Failed to fetch image from IPFS:', error);
      return '/placeholder-image.jpg'; // Fallback image
    }
  },

  // Utility function to check if URI is IPFS
  isIPFS(uri: string): boolean {
    return uri.startsWith('ipfs://') || uri.startsWith('Qm');
  },

  // Convert IPFS URI to HTTP URL
  toHTTP(uri: string): string {
    if (uri.startsWith('ipfs://')) {
      return `${IPFS_CONFIG.pinataGateway}${uri.replace('ipfs://', '')}`;
    }
    if (uri.startsWith('Qm')) {
      return `${IPFS_CONFIG.pinataGateway}${uri}`;
    }
    return uri;
  },

  // Preload metadata for better UX
  async preloadMetadata(uris: string[]): Promise<void> {
    const promises = uris.map(uri => this.fetchMetadata(uri));
    await Promise.allSettled(promises);
  },
};

// Mock data for development
export const mockCampaignMetadata: CampaignMetadata = {
  title: 'DeFi Trading Bot Platform',
  description: `Revolutionary trading bot that analyzes market patterns using advanced ML algorithms. Built on Ethereum with cross-chain support coming in Q2.

## Key Features
- Real-time market analysis
- Automated portfolio rebalancing
- Risk management tools
- Telegram alerts

## Team
**@cryptodev** - 5 years DeFi experience, built 3 protocols  
**@mlexpert** - PhD ML, ex-Google`,
  category: 'DeFi',
  images: ['ipfs://QmMockImage1', 'ipfs://QmMockImage2'],
  website: 'https://tradingbot.io',
  social: {
    twitter: '@tradingbot_io',
    discord: 'discord.gg/tradingbot',
    telegram: '@tradingbot_official',
  },
  rewards: [
    {
      id: 1,
      title: 'Basic Access',
      description: 'API access + documentation',
      minimumContribution: BigInt('500000000000000000'), // 0.5 ETH
      estimatedDelivery: 'Q2 2025',
    },
    {
      id: 2,
      title: 'Premium',
      description: 'Everything + priority support',
      minimumContribution: BigInt('1000000000000000000'), // 1 ETH
      estimatedDelivery: 'Q2 2025',
    },
    {
      id: 3,
      title: 'Pro',
      description: 'Everything + custom features',
      minimumContribution: BigInt('2000000000000000000'), // 2 ETH
      estimatedDelivery: 'Q1 2025',
    },
  ],
};

// Initialize some mock data
if (typeof window !== 'undefined') {
  // Store some demo metadata
  localStorage.setItem('ipfs:QmMockCampaign1', JSON.stringify(mockCampaignMetadata));
  localStorage.setItem('ipfs:QmMockCampaign2', JSON.stringify({
    ...mockCampaignMetadata,
    title: 'Decentralized Note-Taking App',
    description: 'Privacy-first note-taking with end-to-end encryption...',
    category: 'Tools',
  }));
}