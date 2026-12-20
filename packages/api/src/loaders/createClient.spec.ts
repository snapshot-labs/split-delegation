import { afterEach, describe, expect, test } from 'bun:test'
import { gnosis, mainnet } from 'viem/chains'

import createClient from './createClient'

const realFetch = globalThis.fetch

async function request(apiKey?: string) {
  if (apiKey === undefined) delete process.env.BROVIDER_API_KEY
  else process.env.BROVIDER_API_KEY = apiKey
  const calls: { url: string; headers: Headers }[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, headers: new Headers(init.headers) })
    return Response.json({ jsonrpc: '2.0', id: 0, result: '0x1' })
  }) as typeof fetch
  await createClient(mainnet).getBlockNumber({ cacheTime: 0 })
  await createClient(gnosis).getBlockNumber({ cacheTime: 0 })
  return calls
}

describe('createClient', () => {
  afterEach(() => {
    globalThis.fetch = realFetch
    delete process.env.BROVIDER_API_KEY
  })

  test('tags the brovider URL and sends the key as a header only', async () => {
    const calls = await request('secret')
    expect(calls.map((c) => c.url)).toEqual([
      'https://rpc.snapshot.org/1?client=split-delegation',
      'https://rpc.snapshot.org/100?client=split-delegation',
    ])
    for (const { headers } of calls) {
      expect(headers.get('x-api-key')).toBe('secret')
    }
  })

  test('sends no key header without BROVIDER_API_KEY', async () => {
    for (const apiKey of [undefined, '']) {
      const calls = await request(apiKey)
      expect(calls).toHaveLength(2)
      for (const { headers } of calls) {
        expect(headers.has('x-api-key')).toBe(false)
      }
    }
  })
})
