import axios from 'axios';
const BASE_URL = 'https://accounts.spotify.com/api/token';

interface TokenObject {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface ClientCredentialsTokenResponse extends TokenObject {}

interface AuthorizationCodeTokenResponse extends TokenObject {
  refresh_token: string;
  scope: string;
}

interface RefreshTokenResponse extends TokenObject {
  scope: string;
}

export const postClientCredentialsToken = () => {
  return axios<ClientCredentialsTokenResponse>({
    method: 'post',
    url: 'https://accounts.spotify.com/api/token',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization:
        'Basic ' +
        Buffer.from(
          `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString('base64'),
    },
    data: {
      grant_type: 'client_credentials',
    },
  });
};

export const postAuthorizationCodeToken = (code: string) => {
  return axios<AuthorizationCodeTokenResponse>({
    method: 'post',
    url: 'https://accounts.spotify.com/api/token',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization:
        'Basic ' +
        Buffer.from(
          `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString('base64'),
    },
    data: {
      code: code,
      redirect_uri: BASE_URL + '/api/callback',
      grant_type: 'authorization_code',
    },
  });
};

export const postRefreshToken = (refresh_token: string) => {
  return axios<RefreshTokenResponse>({
    method: 'post',
    url: 'https://accounts.spotify.com/api/token',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization:
        'Basic ' +
        Buffer.from(
          `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString('base64'),
    },
    data: {
      grant_type: 'refresh_token',
      refresh_token,
    },
  });
};