import { preview } from 'astro'
export default async function () {
  const server = await preview({ server: { host: '127.0.0.1', port: 4321 } })
  if (server.port !== 4321) {
    await server.stop()
    throw Error('Port 4321 in use')
  }
  return () => server.stop()
}
