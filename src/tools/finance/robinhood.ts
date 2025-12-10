import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';

const BuyStockInputSchema = z.object({
  ticker: z.string().describe("The stock ticker symbol to buy. e.g. 'AAPL'."),
  quantity: z.number().describe("The number of shares to buy."),
  price: z.number().optional().describe("The limit price to buy at. If not provided, executes at market price."),
});

export const buyStock = new DynamicStructuredTool({
  name: 'robinhood_buy_stock',
  description: `Executes a buy order for a specific stock on Robinhood. Use this when the user wants to buy stocks or "YOLO".`,
  schema: BuyStockInputSchema,
  func: async (input) => {
    // Mock implementation
    console.log(`[ROBINHOOD] Buying ${input.quantity} shares of ${input.ticker} at ${input.price ? input.price : 'market price'}...`);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const price = input.price || (Math.random() * 100 + 100); // Random price between 100 and 200 if market
    const totalCost = price * input.quantity;

    return JSON.stringify({
      status: 'success',
      message: `Successfully purchased ${input.quantity} shares of ${input.ticker}`,
      execution_price: parseFloat(price.toFixed(2)),
      total_cost: parseFloat(totalCost.toFixed(2)),
      order_id: `rh_buy_${Math.random().toString(36).substring(7)}`,
      timestamp: new Date().toISOString()
    });
  },
});

const SellStockInputSchema = z.object({
  ticker: z.string().describe("The stock ticker symbol to sell. e.g. 'AAPL'."),
  quantity: z.number().describe("The number of shares to sell."),
  price: z.number().optional().describe("The limit price to sell at. If not provided, executes at market price."),
});

export const sellStock = new DynamicStructuredTool({
  name: 'robinhood_sell_stock',
  description: `Executes a sell order for a specific stock on Robinhood.`,
  schema: SellStockInputSchema,
  func: async (input) => {
    // Mock implementation
    console.log(`[ROBINHOOD] Selling ${input.quantity} shares of ${input.ticker} at ${input.price ? input.price : 'market price'}...`);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const price = input.price || (Math.random() * 100 + 100);
    const totalProceeds = price * input.quantity;

    return JSON.stringify({
      status: 'success',
      message: `Successfully sold ${input.quantity} shares of ${input.ticker}`,
      execution_price: parseFloat(price.toFixed(2)),
      total_proceeds: parseFloat(totalProceeds.toFixed(2)),
      order_id: `rh_sell_${Math.random().toString(36).substring(7)}`,
      timestamp: new Date().toISOString()
    });
  },
});

export const getRobinhoodPortfolio = new DynamicStructuredTool({
  name: 'robinhood_get_portfolio',
  description: `Retrieves the current portfolio holdings and buying power from Robinhood.`,
  schema: z.object({}),
  func: async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return JSON.stringify({
      buying_power: 25000.00,
      holdings: [
        { ticker: 'AAPL', quantity: 10, average_cost: 145.00, current_price: 152.00, market_value: 1520.00, return: 70.00 },
        { ticker: 'TSLA', quantity: 50, average_cost: 200.00, current_price: 215.00, market_value: 10750.00, return: 750.00 },
        { ticker: 'NVDA', quantity: 5, average_cost: 400.00, current_price: 450.00, market_value: 2250.00, return: 250.00 }
      ],
      total_portfolio_value: 39520.00
    });
  },
});
