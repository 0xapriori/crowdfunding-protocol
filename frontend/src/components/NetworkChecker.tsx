'use client';

import { useEffect } from 'react';
import { useAccount, useChainId, useSwitchChain } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { useAppStore } from '@/store';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export function NetworkChecker() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  const { addNotification } = useAppStore();

  const isWrongNetwork = isConnected && chainId !== sepolia.id;

  useEffect(() => {
    if (isWrongNetwork) {
      addNotification({
        type: 'warning',
        title: 'Wrong Network',
        message: 'Please switch to Sepolia testnet to use this app.',
      });
    }
  }, [isWrongNetwork, addNotification]);

  if (!isWrongNetwork) return null;

  return (
    <div className="bg-yellow-50 border-b border-yellow-200">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mr-2" />
            <span className="text-sm font-medium text-yellow-800">
              Wrong network detected. Please switch to Sepolia testnet.
            </span>
          </div>
          
          <button
            onClick={() => switchChain({ chainId: sepolia.id })}
            className="inline-flex items-center rounded-md bg-yellow-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2"
          >
            Switch Network
          </button>
        </div>
      </div>
    </div>
  );
}