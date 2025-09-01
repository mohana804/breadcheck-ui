export const getRandomCurrencyCode = (): string => {
  // const supportedCurrencies = ['USD', 'EUR', 'INR'];
  const supportedCurrencies = ['USD'];
  const randomIndex = Math.floor(Math.random() * supportedCurrencies.length);
  return supportedCurrencies[randomIndex];
};

export const formatCurrency = (value: number, currencyCode?: string, transactionUnit?:string): string => {
  //console.log('transactionUnit', transactionUnit);
  if (transactionUnit && transactionUnit?.toLowerCase() !== 'currency') {
    return `${value} ${transactionUnit}`;
  }
  if (currencyCode?.toUpperCase() === 'EURO') currencyCode = 'EUR';
  if (currencyCode?.toLowerCase() === 'dong1') currencyCode = 'USD';
  // Validate currency code against supported currencies
  const supportedCurrencies = ['USD']; // Match the supportedCurrencies from getRandomCurrencyCode
  const validCurrencyCode =
    currencyCode && supportedCurrencies.includes(currencyCode.toUpperCase()) ? currencyCode : getRandomCurrencyCode();
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: validCurrencyCode
  }).format(value);
};
