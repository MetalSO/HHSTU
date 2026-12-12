import { preview } from 'astro'
export default async function () {
  const server = await preview({ server: { host: '127.0.0.1', port: 14321 } })
  process.env.PREVIEW_URL = 'http://127.0.0.1:' + server.port + '/HHSTU-INF/'
  return () => server.stop()
}
