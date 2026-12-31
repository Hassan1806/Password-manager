const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const NUMBERS = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?'
const UINT32_RANGE = 2 ** 32

const randomIndex = (max) => {
  const cryptoApi = globalThis.crypto
  if (!cryptoApi?.getRandomValues) {
    throw new Error('Secure random number generation is unavailable')
  }

  const limit = UINT32_RANGE - (UINT32_RANGE % max)
  const value = new Uint32Array(1)

  do {
    cryptoApi.getRandomValues(value)
  } while (value[0] >= limit)

  return value[0] % max
}

export const generatePassword = ({
  length = 16,
  includeNumbers = true,
  includeSymbols = true
} = {}) => {
  if (!Number.isInteger(length) || length < 12 || length > 32) {
    throw new RangeError('Password length must be between 12 and 32 characters')
  }

  const groups = [LOWERCASE, UPPERCASE]
  if (includeNumbers) groups.push(NUMBERS)
  if (includeSymbols) groups.push(SYMBOLS)

  const characters = groups.map(group => group[randomIndex(group.length)])
  const alphabet = groups.join('')

  while (characters.length < length) {
    characters.push(alphabet[randomIndex(alphabet.length)])
  }

  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1)
    const character = characters[index]
    characters[index] = characters[swapIndex]
    characters[swapIndex] = character
  }

  return characters.join('')
}
