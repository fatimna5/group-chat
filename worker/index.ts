import { zValidator } from '@hono/zod-validator'
import { desc, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { z } from 'zod'

import { groups } from './schema'

export { ChatRoom } from './chat-room'

type Env = { Bindings: Cloudflare.Env }

const createGroupSchema = z.object({
  name: z.string().trim().min(1).max(60),
})

const joinQuerySchema = z.object({
  name: z.string().trim().min(1).max(30),
})

const app = new Hono<Env>().basePath('/api')

app.get('/groups', async (c) => {
  const rows = await drizzle(c.env.DB).select().from(groups).orderBy(desc(groups.createdAt))
  return c.json(rows)
})

app.post('/groups', zValidator('json', createGroupSchema), async (c) => {
  const { name } = c.req.valid('json')
  const [row] = await drizzle(c.env.DB)
    .insert(groups)
    .values({ id: crypto.randomUUID(), name })
    .returning()
  return c.json(row, 201)
})

app.get('/groups/:id', async (c) => {
  const [row] = await drizzle(c.env.DB).select().from(groups).where(eq(groups.id, c.req.param('id')))
  return row ? c.json(row) : c.json({ error: 'Group not found' }, 404)
})

app.get('/groups/:id/ws', zValidator('query', joinQuerySchema), async (c) => {
  if (c.req.header('Upgrade') !== 'websocket') {
    return c.json({ error: 'Expected WebSocket upgrade' }, 426)
  }
  const id = c.req.param('id')
  const [row] = await drizzle(c.env.DB).select().from(groups).where(eq(groups.id, id))
  if (!row) return c.json({ error: 'Group not found' }, 404)

  const { name } = c.req.valid('query')
  const url = new URL(c.req.url)
  url.search = new URLSearchParams({ name }).toString()
  const stub = c.env.CHAT_ROOM.get(c.env.CHAT_ROOM.idFromName(id))
  return stub.fetch(new Request(url, c.req.raw))
})

export default app
