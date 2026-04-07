import { Hono } from "hono";
import { serve } from "@hono/node-server";

const app = new Hono();

app.use("*", async (c, next) => {
    c.header("Access-Control-Allow-Origin", "http://127.0.0.1:3000");
    c.header("Access-Control-Allow-Headers", "Content-Type");
    c.header("Access-Control-Allow-Methods", "POST, GET, OPTIONS");

    if (c.req.method === "OPTIONS") {
        return c.body(null, 204);
    }

    await next()
});

app.get("/", (c) => {
    return c.text("Server Is Running");
});

app.post("/verify", async (c) => {
    try {
        const body = await c.req.json();
        const token = body.token;

        if (!token) {
            return c.json({ success: false, error: "No Token"}, 400);
        }

        const secret = process.env.SECRET;

        const res = await fetch(
            "https://www.google.com/recaptcha/api/siteverify",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    secret,
                    response: token,
                }),
            }
        );

        const data = await res.json();

        return c.json(data);

    } catch (err) {
        return c.json({ success: false, error: "Server Error:", err}, 500);
    }
});

const PORT = 8020;

serve({
    fetch: app.fetch,
    port: PORT,
});

console.log(`🚀 Server running on http://localhost:${PORT}`);
