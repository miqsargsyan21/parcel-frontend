import { NextResponse, type NextRequest } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    const mcpUrl = process.env.MCP_HTTP_URL || process.env.MCP_HTTP || "http://localhost:4545"

    const resp = await fetch(`${mcpUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message })
    })

    const data = await resp.json()

    if (!resp.ok) {
      const err = (data && (data.error || data.message)) || "MCP error"
      return NextResponse.json({ error: err }, { status: resp.status })
    }

    let responseText: string | undefined = data?.human

    if (!responseText) {
      const content = data?.content ?? []
      responseText = Array.isArray(content)
        ? content
            .map((c: any) => {
              if (!c) return ""
              if (typeof c.text === "string") return c.text
              if (typeof c === "string") return c
              if (c.type === "json" && c.json) return "```json\n" + JSON.stringify(c.json, null, 2) + "\n```"
              if (c.type === "text" && c.text) return c.text
              return typeof c === "object" ? JSON.stringify(c) : String(c)
            })
            .filter(Boolean)
            .join("\n\n")
        : "No content returned from MCP."
    }

    return NextResponse.json({ response: responseText || "No content returned from MCP." })
  } catch (error) {
    console.error("Chat API error:", error)
    return NextResponse.json({ error: "Failed to process chat message" }, { status: 500 })
  }
}
