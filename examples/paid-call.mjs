// Calls a paid ZultX tool and pays for it with x402 (USDC on Base).
// Usage: PRIVATE_KEY=0x... node paid-call.mjs <tool> '<json arguments>'
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createx402MCPClient } from "@x402/mcp";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const MAX_AMOUNT = 50_000n; // $0.05 (USDC has 6 decimals)
const [tool = "get_whale_feed", args = "{}"] = process.argv.slice(2);
if (!process.env.PRIVATE_KEY) throw new Error("Set PRIVATE_KEY to a wallet that holds a little USDC on Base");

const client = createx402MCPClient({
  name: "zultx-example",
  version: "1.0.0",
  schemes: [{ network: "eip155:8453", client: new ExactEvmScheme(privateKeyToAccount(process.env.PRIVATE_KEY)) }],
  autoPayment: true,
  onPaymentRequested: async ({ paymentRequired }) =>
    paymentRequired.accepts.every((a) => a.network === "eip155:8453" && BigInt(a.amount) <= MAX_AMOUNT),
});

await client.connect(new StreamableHTTPClientTransport(new URL("https://www.zultx.online/api/mcp")));
try {
  const result = await client.callTool(tool, JSON.parse(args));
  console.log(result.content?.[0]?.text);
  console.log("Payment:", result.paymentResponse ?? "none");
} finally {
  await client.close();
}
