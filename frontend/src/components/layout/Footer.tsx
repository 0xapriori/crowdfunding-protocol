'use client';

import Link from 'next/link';

const footerLinks = {
  platform: [
    { name: 'How it Works', href: '/how-it-works' },
    { name: 'Success Stories', href: '/success-stories' },
    { name: 'Statistics', href: '/stats' },
    { name: 'Roadmap', href: '/roadmap' },
  ],
  resources: [
    { name: 'Documentation', href: '/docs' },
    { name: 'API', href: '/api' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Support', href: '/support' },
  ],
  legal: [
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'Disclaimer', href: '/disclaimer' },
  ],
  social: [
    { name: 'Twitter', href: '#' },
    { name: 'Discord', href: '#' },
    { name: 'Telegram', href: '#' },
    { name: 'GitHub', href: '#' },
  ],
};

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8 xl:col-span-1">
            <div>
              <Link href="/" className="text-2xl font-bold text-blue-600">
                CrowdFund
              </Link>
              <p className="mt-4 text-sm text-gray-600 max-w-md">
                Revolutionary crowdfunding where you always profit. Get rewards if campaigns succeed, 
                or contribution + bonus if they fail. Built on Ethereum.
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                Network Status
              </h3>
              <div className="mt-2 flex items-center space-x-2">
                <div className="h-2 w-2 bg-green-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Sepolia Testnet</span>
              </div>
            </div>
          </div>
          
          <div className="mt-12 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                  Platform
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  {footerLinks.platform.map((item) => (
                    <li key={item.name}>
                      <Link 
                        href={item.href} 
                        className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                  Resources
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  {footerLinks.resources.map((item) => (
                    <li key={item.name}>
                      <Link 
                        href={item.href} 
                        className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                  Legal
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  {footerLinks.legal.map((item) => (
                    <li key={item.name}>
                      <Link 
                        href={item.href} 
                        className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">
                  Community
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  {footerLinks.social.map((item) => (
                    <li key={item.name}>
                      <a 
                        href={item.href} 
                        className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12 border-t border-gray-200 pt-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex space-x-6 md:order-2">
              <p className="text-sm text-gray-600">
                Smart Contracts verified on Etherscan
              </p>
            </div>
            
            <p className="mt-8 text-sm text-gray-600 md:order-1 md:mt-0">
              &copy; 2025 Crowdfunding Platform. Built with ❤️ for the Web3 community.
            </p>
          </div>
          
          <div className="mt-4 text-xs text-gray-500">
            <p>
              ⚠️ This is a testnet deployment. Do not send real ETH to these contracts. 
              Use only Sepolia testnet ETH for testing purposes.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}