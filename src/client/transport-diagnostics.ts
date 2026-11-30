const CREDENTIAL_HEADER =
  /^(?:authorization|proxy-authorization|cookie|set-cookie|x-.*api.*key.*)$/i;

export function credentialRedactor(
  apiKey: string,
  headers: Record<string, string> = {}
): (value: string) => string {
  const credentials = [apiKey];
  for (const [name, value] of Object.entries(headers)) {
    if (!CREDENTIAL_HEADER.test(name)) continue;

    credentials.push(value);
    if (/authorization$/i.test(name)) {
      credentials.push(value.replace(/^\S+\s+/, ''));
    } else if (/^cookie$/i.test(name)) {
      for (const cookie of value.split(';')) {
        const equals = cookie.indexOf('=');
        if (equals !== -1) credentials.push(cookie.slice(equals + 1).trim());
      }
    }
  }

  const secrets = [...new Set(credentials.filter(Boolean))].sort((a, b) => b.length - a.length);
  return (value) => secrets.reduce((text, secret) => text.split(secret).join('[REDACTED]'), value);
}

export function diagnosticUrl(url: string, redact: (value: string) => string): string {
  // Omit the entire query, fragment and URL credentials from diagnostics.
  return redact(url.split(/[?#]/, 1)[0].replace(/^((?:[a-z][a-z\d+.-]*:)?\/\/)[^/]*@/i, '$1'));
}

export function diagnosticResponse(data: unknown, redact: (value: string) => string): unknown {
  // Preserve the API's JSON error payload, without transport objects (such as response
  // streams, which can retain sockets and request headers) or reflected credentials.
  if (typeof data === 'string') return redact(data);
  if (data === null || typeof data === 'boolean' || typeof data === 'number') return data;
  if (Array.isArray(data)) {
    return data.map((value: unknown) => diagnosticResponse(value, redact));
  }
  if (
    typeof data === 'object' &&
    (Object.getPrototypeOf(data) === Object.prototype || Object.getPrototypeOf(data) === null)
  ) {
    return Object.fromEntries(
      Object.entries(data)
        .filter(([key]) => !CREDENTIAL_HEADER.test(key))
        .map(([key, value]) => [redact(key), diagnosticResponse(value, redact)])
    );
  }
  return undefined;
}
