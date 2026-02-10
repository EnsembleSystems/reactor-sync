import type { OAuthCredentials } from '../types/index.js';

const TOKEN_URL = 'https://ims-na1.adobelogin.com/ims/token/v3';

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export async function getAccessToken(credentials: OAuthCredentials): Promise<string> {
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
    scope: credentials.scopes.join(','),
  });

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let detail = errorText;
    try {
      const parsed = JSON.parse(errorText);
      detail = parsed.error_description || parsed.error || errorText;
    } catch {
      // use raw text
    }
    throw new Error(
      `Failed to retrieve access token: ${detail}. Check credentials in settings file.`
    );
  }

  const data = (await response.json()) as TokenResponse;
  return data.access_token;
}
