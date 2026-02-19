export async function POST(req: Request) {
  const { url } = await req.json()

  try {
    const response = await fetch(url)
    const html = await response.text()

    const match = html.match(/<title>(.*?)<\/title>/i)
    const title = match ? match[1] : 'Untitled'

    return Response.json({ title })
  } catch {
    return Response.json({ title: '' })
  }
}
