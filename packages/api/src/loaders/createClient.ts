import { config } from 'dotenv'
import { Chain, PublicClient, createPublicClient, http } from 'viem'

config()

export default function (chain: Chain): PublicClient {
  const url = `https://rpc.snapshot.org/${chain.id}?client=split-delegation`
  // our Keycard key, so brovider counts these requests as ours: sent as a
  // header, never in the URL
  const apiKey = process.env.BROVIDER_API_KEY

  return createPublicClient({
    chain,
    transport: http(url, {
      fetchOptions: apiKey ? { headers: { 'x-api-key': apiKey } } : undefined,
    }),
  })
}
