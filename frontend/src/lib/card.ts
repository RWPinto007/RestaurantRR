export function digitsOnly(value: string) {
  return value.replace(/\D/g, '');
}

export function detectBrand(cardNumber: string) {
  const digits = digitsOnly(cardNumber);
  if (digits.startsWith('4')) return 'visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  return 'card';
}

export function luhnValid(cardNumber: string) {
  const digits = digitsOnly(cardNumber);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function tokenizeCard(input: {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  holderName: string;
}) {
  const number = digitsOnly(input.cardNumber);
  const cvv = digitsOnly(input.cvv);
  const expiry = input.expiryDate.trim();
  const match = expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);

  if (!luhnValid(number)) {
    throw new Error('Enter a valid card number');
  }
  if (!match) {
    throw new Error('Use expiry format MM/YY');
  }
  if (cvv.length < 3 || cvv.length > 4) {
    throw new Error('Enter a valid CVV');
  }
  if (input.holderName.trim().length < 2) {
    throw new Error('Enter the name on the card');
  }

  return {
    brand: detectBrand(number),
    last4: number.slice(-4),
    expMonth: match[1],
    expYear: match[2],
    holderName: input.holderName.trim(),
  };
}
