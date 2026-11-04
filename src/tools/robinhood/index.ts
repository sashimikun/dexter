import { z } from 'zod';
import { StructuredTool } from '@langchain/core/tools';
import { RobinhoodClient } from './client.js';

const client = new RobinhoodClient();

class RobinhoodGetQuote extends StructuredTool {
  name = 'robinhood_get_quote';
  description = 'Get real-time quote for a stock from Robinhood.';
  schema = z.object({
    symbol: z.string().describe('The stock ticker symbol, e.g. AAPL'),
  });

  async _call({ symbol }: { symbol: string }) {
    try {
      const quote = await client.getQuote(symbol);
      return JSON.stringify(quote, null, 2);
    } catch (error: any) {
      return `Error fetching quote: ${error.message}`;
    }
  }
}

class RobinhoodGetAccount extends StructuredTool {
  name = 'robinhood_get_account';
  description = 'Get Robinhood account details including buying power and cash.';
  schema = z.object({});

  async _call() {
    try {
      const account = await client.getAccount();
      return JSON.stringify(account, null, 2);
    } catch (error: any) {
      return `Error fetching account: ${error.message}`;
    }
  }
}

class RobinhoodGetPositions extends StructuredTool {
  name = 'robinhood_get_positions';
  description = 'Get current open positions in Robinhood account.';
  schema = z.object({});

  async _call() {
    try {
      const positions = await client.getPositions();
      // We might want to enrich this with symbol names as positions usually just have instrument URLs
      // For now, raw data is a good start, or we could fetch instrument details for each (expensive).
      // Let's return raw for now or filter for non-zero.
      return JSON.stringify(positions, null, 2);
    } catch (error: any) {
      return `Error fetching positions: ${error.message}`;
    }
  }
}

class RobinhoodPlaceOrder extends StructuredTool {
  name = 'robinhood_place_order';
  description = 'Place a buy or sell order on Robinhood. USE WITH CAUTION. This executes real trades if connected to a real account.';
  schema = z.object({
    symbol: z.string().describe('The stock ticker symbol, e.g. AAPL'),
    quantity: z.number().positive().describe('Number of shares to buy or sell'),
    side: z.enum(['buy', 'sell']).describe('Order side: buy or sell'),
    type: z.enum(['market', 'limit']).describe('Order type: market or limit'),
    price: z.number().optional().describe('Limit price (required for limit orders)'),
  });

  async _call({ symbol, quantity, side, type, price }: { symbol: string, quantity: number, side: 'buy' | 'sell', type: 'market' | 'limit', price?: number }) {
    try {
      const order = await client.placeOrder(symbol, quantity, side, type, price);
      return JSON.stringify(order, null, 2);
    } catch (error: any) {
      return `Error placing order: ${error.message}`;
    }
  }
}

export const robinhoodTools = [
  new RobinhoodGetQuote(),
  new RobinhoodGetAccount(),
  new RobinhoodGetPositions(),
  new RobinhoodPlaceOrder(),
];
