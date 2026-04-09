# FlareSnip 🔥

STILL A WIP!!

This is an open source URL shortener, built with Next.js in TypeScript, using Cloudflare's D1 and Workers KV.

## Features

- **Complete Admin Interface**: Create, read, update, and delete short URLs
- **Smart URL Generation**: Auto-generate unique short URLs with collision prevention
- **GitHub Integration**: Save redirects directly to your GitHub repository
- **OAuth2 Authentication**: Secure GitHub login
- **Cloudflare Pages Ready**: Export `_redirects` files for seamless deployment
- **Responsive Design**: Works perfectly on desktop and mobile
- **Local Storage**: Client-side persistence for offline functionality

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. GitHub OAuth Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/applications/new)
2. Create a new OAuth App with these settings:
   - **Application name**: Your app name
   - **Homepage URL**: `http://localhost:5173` (for development)
   - **Authorization callback URL**: `http://localhost:5173/auth/callback`
3. Copy the Client ID and create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your GitHub Client ID:

```
VITE_GITHUB_CLIENT_ID=your_actual_client_id_here
```

### 3. Backend Service (Required for Production)

The GitHub OAuth flow requires a backend service to securely exchange the authorization code for an access token. You'll need to implement an endpoint that:

1. Receives the authorization code from the frontend
2. Exchanges it for an access token using your client secret
3. Returns the token to the frontend

Example backend endpoint (Node.js/Express):

```javascript
app.post("/auth/github", async (req, res) => {
  const { code } = req.body;

  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code: code,
    }),
  });

  const data = await response.json();
  res.json({ access_token: data.access_token });
});
```

### 4. Development

```bash
npm run dev
```

### 5. Production Deployment

1. Build the application:

```bash
npm run build
```

2. Deploy to Cloudflare Pages:
   - Connect your GitHub repository to Cloudflare Pages
   - Set build command: `npm run build`
   - Set build output directory: `dist`
   - Add environment variable: `VITE_GITHUB_CLIENT_ID`

## Usage

1. **Access the Admin Panel**: Navigate to `/admin`
2. **GitHub Authentication**: Click "Login with GitHub" to connect your account
3. **Repository Setup**: Configure which repository and branch to save redirects to
4. **Create Short URLs**: Use the form to create new short URLs
5. **Manage URLs**: Edit, delete, and search through your short URLs
6. **Deploy**: Save redirects to GitHub, which will automatically deploy to Cloudflare Pages

## File Structure

```
src/
├── components/
│   ├── AdminPanel.tsx      # Main admin interface
│   ├── GitHubAuth.tsx      # GitHub authentication component
│   ├── ShorturlForm.tsx    # Form for creating/editing URLs
│   └── ShorturlList.tsx    # List and management of URLs
├── utils/
│   ├── github.ts           # GitHub API integration
│   ├── localStorage.ts     # Local storage utilities
│   ├── shorturlGenerator.ts # URL generation logic
│   └── urlUtils.ts         # URL validation utilities
└── types/
    └── index.ts            # TypeScript type definitions
```

## Environment Variables

- `VITE_GITHUB_CLIENT_ID`: Your GitHub OAuth App Client ID

## Security Notes

- The GitHub client secret must be kept secure on your backend
- Never expose the client secret in frontend code
- Use HTTPS in production
- Implement proper CORS policies on your backend

## License

MIT License - feel free to use this in your own projects!
