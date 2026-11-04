const BASE_URL = 'https://api.robinhood.com';

export class RobinhoodClient {
  private token: string;
  private accountNumber: string | null = null;

  constructor() {
    this.token = process.env.ROBINHOOD_ACCESS_TOKEN || '';
    if (!this.token) {
      console.warn('ROBINHOOD_ACCESS_TOKEN is not set. Robinhood tools will fail if used.');
    }
  }

  private async request(path: string, options: RequestInit = {}) {
    if (!this.token) {
      throw new Error('ROBINHOOD_ACCESS_TOKEN is not configured.');
    }

    const url = `${BASE_URL}${path}`;
    const headers = {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Robinhood API error: ${response.status} ${response.statusText} - ${body}`);
    }

    return response.json();
  }

  async getQuote(symbol: string) {
    // Quote data is sometimes public or requires lighter auth, but we use the token.
    // Endpoint: /quotes/{symbol}/
    return this.request(`/quotes/${symbol.toUpperCase()}/`);
  }

  async getAccount() {
    // Endpoint: /accounts/
    const data = await this.request('/accounts/');
    if (data.results && data.results.length > 0) {
        this.accountNumber = data.results[0].account_number;
        return data.results[0];
    }
    return null;
  }

  async getPositions() {
    if (!this.accountNumber) {
        await this.getAccount();
    }
    if (!this.accountNumber) {
        throw new Error('Could not determine account number.');
    }
    // Endpoint: /accounts/{account_number}/positions/
    // Or just /positions/ ? Documentation says /accounts/.../positions/ usually
    // robinhood-node uses `nonzero_positions` via some internal filtering, but `positions` endpoint exists.
    // Let's try to find the positions URL from the account object if possible, but hardcoding the pattern is common.
    
    // We can also use `https://api.robinhood.com/positions/?nonzero=true` if supported, 
    // but let's stick to the account-bound one which is safer.
    return this.request(`/accounts/${this.accountNumber}/positions/`);
  }

  async getInstrument(urlOrId: string) {
    if (urlOrId.startsWith('http')) {
        // If it's a full URL, we might need to strip base or just use fetch directly, 
        // but `request` appends BASE_URL.
        // If the URL is full `https://api.robinhood.com/...`, we should handle it.
        if (urlOrId.startsWith(BASE_URL)) {
            const path = urlOrId.replace(BASE_URL, '');
            return this.request(path);
        }
    }
    // Assume it's an ID or symbol logic needed? 
    // Usually orders return instrument URL.
    // If we need to find instrument by symbol:
    return this.request(`/instruments/?symbol=${urlOrId}`);
  }

  async placeOrder(symbol: string, quantity: number, side: 'buy' | 'sell', type: 'market' | 'limit', price?: number) {
    if (!this.accountNumber) {
        await this.getAccount();
    }
    if (!this.accountNumber) {
        throw new Error('Could not determine account number.');
    }

    // First get instrument URL
    const instrumentData = await this.request(`/instruments/?symbol=${symbol.toUpperCase()}`);
    if (!instrumentData.results || instrumentData.results.length === 0) {
        throw new Error(`Instrument not found for symbol ${symbol}`);
    }
    const instrumentUrl = instrumentData.results[0].url;

    const payload: any = {
        account: `${BASE_URL}/accounts/${this.accountNumber}/`,
        instrument: instrumentUrl,
        symbol: symbol.toUpperCase(),
        type: type,
        time_in_force: 'gfd', // Good for day
        trigger: 'immediate',
        side: side,
        quantity: quantity,
    };

    if (type === 'limit') {
        if (!price) throw new Error('Price is required for limit orders');
        payload.price = price;
    }

    // For market orders, Robinhood sometimes requires price/quantity details or just quantity.
    
    return this.request('/orders/', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
  }
}
