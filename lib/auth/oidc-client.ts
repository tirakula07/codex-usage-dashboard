import {
  allowInsecureRequests,
  authorizationCodeGrant,
  buildAuthorizationUrl,
  calculatePKCECodeChallenge,
  discovery,
  randomNonce,
  randomPKCECodeVerifier,
  randomState,
} from "openid-client";
import type { OidcClaims, OidcConfig } from "./oidc-config";

async function getConfiguration(config: OidcConfig) {
  const issuer = new URL(config.issuer);
  return discovery(issuer, config.clientId, config.clientSecret, undefined, {
    execute: issuer.protocol === "http:" ? [allowInsecureRequests] : undefined,
  });
}

export async function createOidcAuthorization(config: OidcConfig) {
  const oidc = await getConfiguration(config);
  const state = randomState();
  const nonce = randomNonce();
  const pkceCodeVerifier = randomPKCECodeVerifier();
  const codeChallenge = await calculatePKCECodeChallenge(pkceCodeVerifier);
  const authorizationUrl = buildAuthorizationUrl(oidc, {
    redirect_uri: config.redirectUri,
    scope: "openid email profile",
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    state,
    nonce,
  });

  return {
    authorizationUrl,
    state,
    nonce,
    pkceCodeVerifier,
  };
}

export async function completeOidcAuthorization(
  config: OidcConfig,
  currentUrl: URL,
  checks: {
    expectedState: string;
    expectedNonce: string;
    pkceCodeVerifier: string;
  },
) {
  const oidc = await getConfiguration(config);
  const tokens = await authorizationCodeGrant(oidc, currentUrl, {
    expectedState: checks.expectedState,
    expectedNonce: checks.expectedNonce,
    pkceCodeVerifier: checks.pkceCodeVerifier,
  });
  return tokens.claims() as OidcClaims | undefined;
}
