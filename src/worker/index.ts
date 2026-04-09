import { Hono } from "hono";

type Bindings = {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.post("/auth/token", async (c) => {
  try {
    const { code } = await c.req.json<{ code: string }>();

    if (!code) {
      return c.json({ error: "Missing code parameter" }, 400);
    }

    const clientId = c.env.GITHUB_CLIENT_ID || "your_github_client_id";
    const clientSecret = c.env.GITHUB_CLIENT_SECRET;

    if (!clientSecret) {
      return c.json({ error: "Client secret not configured" }, 500);
    }

    const response = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      }
    );

    const data = await response.json();
    return c.json(data);
  } catch {
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default app;