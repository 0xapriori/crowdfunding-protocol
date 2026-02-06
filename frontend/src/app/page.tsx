import Link from 'next/link';
import { AppLayout } from '@/components/layout/AppLayout';
import { ArrowRightIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export default function Home() {
  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
              <span className="block">Risk-Free</span>
              <span className="block text-blue-600">Web3 Crowdfunding</span>
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg text-gray-600">
              Revolutionary crowdfunding where you <strong>always profit</strong>. 
              Get rewards if campaigns succeed, or contribution + bonus if they fail.
            </p>
            
            {/* Value Proposition */}
            <div className="mt-8 bg-white/70 backdrop-blur rounded-2xl p-6 mx-auto max-w-2xl">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="text-center">
                  <CheckCircleIcon className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Campaign Succeeds</div>
                  <div className="text-xs text-gray-600">Get your chosen rewards</div>
                </div>
                <div className="text-center">
                  <CheckCircleIcon className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Campaign Fails</div>
                  <div className="text-xs text-gray-600">Get contribution + bonus back</div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/campaigns"
                className="inline-flex items-center justify-center rounded-md bg-blue-600 px-8 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Start as Backer
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/create"
                className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-8 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Launch Campaign
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Simple, transparent, and guaranteed profitable outcomes for all participants
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-gray-900">
                Browse Campaigns
              </h3>
              <p className="mt-2 text-gray-600">
                Discover innovative projects with transparent bonus rates and success probabilities.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <span className="text-2xl font-bold text-blue-600">2</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-gray-900">
                Contribute with Confidence
              </h3>
              <p className="mt-2 text-gray-600">
                Back projects knowing you'll profit either way - rewards or bonus refund guaranteed.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <span className="text-2xl font-bold text-blue-600">3</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-gray-900">
                Always Win
              </h3>
              <p className="mt-2 text-gray-600">
                Success means rewards, failure means bonus profit. You can't lose!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Example Section */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Real Example
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              See how you always come out ahead
            </p>
          </div>

          <div className="mt-12 bg-white rounded-2xl shadow-lg p-8 mx-auto max-w-4xl">
            <div className="text-center mb-8">
              <h3 className="text-xl font-semibold text-gray-900">
                Contribute 1 ETH to "DeFi Trading Bot" with 12% bonus rate
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-green-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <CheckCircleIcon className="h-6 w-6 text-green-500 mr-2" />
                  <h4 className="text-lg font-semibold text-green-900">Campaign Succeeds</h4>
                </div>
                <p className="text-green-800 mb-4">
                  You receive premium tier rewards worth 1.2+ ETH
                </p>
                <div className="text-2xl font-bold text-green-600">
                  +20% Return
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <CheckCircleIcon className="h-6 w-6 text-blue-500 mr-2" />
                  <h4 className="text-lg font-semibold text-blue-900">Campaign Fails</h4>
                </div>
                <p className="text-blue-800 mb-4">
                  You receive 1.12 ETH back (1 ETH + 12% bonus)
                </p>
                <div className="text-2xl font-bold text-blue-600">
                  +12% Guaranteed
                </div>
              </div>
            </div>

            <div className="text-center mt-8">
              <p className="text-lg font-semibold text-gray-900">
                Either way, you profit! 🎯
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Stats */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Platform Statistics
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">124</div>
              <div className="mt-2 text-sm text-gray-600">Active Campaigns</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">2,456</div>
              <div className="mt-2 text-sm text-gray-600">ETH Raised</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">78%</div>
              <div className="mt-2 text-sm text-gray-600">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">12.5%</div>
              <div className="mt-2 text-sm text-gray-600">Avg Bonus Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to Start Profiting?
            </h2>
            <p className="mt-4 text-xl text-blue-100 max-w-2xl mx-auto">
              Join the revolution in risk-free crowdfunding. Connect your wallet and start backing projects today.
            </p>
            
            <div className="mt-10">
              <Link
                href="/campaigns"
                className="inline-flex items-center justify-center rounded-md bg-white px-8 py-3 text-base font-medium text-blue-600 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
              >
                Explore Campaigns
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
