import { 
  formatCurrency, 
  formatTimeRemaining, 
  truncateAddress,
  parseEtherSafe,
  formatEtherSafe 
} from '@/lib/utils'

describe('Utils', () => {
  describe('formatCurrency', () => {
    it('formats wei to ETH correctly', () => {
      expect(formatCurrency(1000000000000000000n)).toBe('1.0')
      expect(formatCurrency(500000000000000000n)).toBe('0.5')
      expect(formatCurrency(1234567890123456789n)).toBe('1.235')
    })

    it('handles zero values', () => {
      expect(formatCurrency(0n)).toBe('0.0')
    })

    it('handles large values', () => {
      expect(formatCurrency(123456000000000000000000n)).toBe('123456.0')
    })
  })

  describe('formatTimeRemaining', () => {
    it('formats seconds to human readable time', () => {
      expect(formatTimeRemaining(3600)).toBe('1h')
      expect(formatTimeRemaining(86400)).toBe('1d')
      expect(formatTimeRemaining(3661)).toBe('1h 1m')
      expect(formatTimeRemaining(90061)).toBe('1d 1h 1m')
    })

    it('handles zero and negative values', () => {
      expect(formatTimeRemaining(0)).toBe('Ended')
      expect(formatTimeRemaining(-100)).toBe('Ended')
    })

    it('handles less than a minute', () => {
      expect(formatTimeRemaining(30)).toBe('<1m')
    })
  })

  describe('truncateAddress', () => {
    it('truncates Ethereum addresses correctly', () => {
      const address = '0x1234567890123456789012345678901234567890'
      expect(truncateAddress(address)).toBe('0x1234...7890')
    })

    it('handles empty string', () => {
      expect(truncateAddress('')).toBe('')
    })

    it('handles short addresses', () => {
      expect(truncateAddress('0x12345')).toBe('0x12345')
    })
  })

  describe('parseEtherSafe', () => {
    it('parses valid ether values', () => {
      expect(parseEtherSafe('1.0')).toBe(1000000000000000000n)
      expect(parseEtherSafe('0.5')).toBe(500000000000000000n)
    })

    it('handles invalid values', () => {
      expect(parseEtherSafe('invalid')).toBeNull()
      expect(parseEtherSafe('')).toBeNull()
    })
  })

  describe('formatEtherSafe', () => {
    it('formats wei values safely', () => {
      expect(formatEtherSafe(1000000000000000000n)).toBe('1.0')
      expect(formatEtherSafe(0n)).toBe('0.0')
    })
  })
})