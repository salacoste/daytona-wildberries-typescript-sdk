import type { AxiosResponseTransformer } from 'axios';

// Consume strings through their closing quote or end of input. Quoting digits inside
// an unfinished string or in an unquoted object key could accidentally make invalid JSON valid.
const JSON_TOKEN =
  /"[^"\\]*(?:\\[\s\S][^"\\]*)*(?:"|\\?$)|(-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)([ \t\r\n]*:?)/g;

/** Preserve unsafe integer tokens before Axios converts JSON numbers to JavaScript numbers. */
export function withExactJsonIntegers(
  defaults: AxiosResponseTransformer | AxiosResponseTransformer[] | undefined
): AxiosResponseTransformer {
  const transforms = [defaults ?? []].flat();

  return function (data: unknown, headers, status): unknown {
    const parseJson =
      this.responseType === 'json' ||
      (!this.responseType && this.transitional?.forcedJSONParsing !== false);

    // Keep the standard Axios handling of text, binary, and already-decoded responses.
    const exactData =
      parseJson && typeof data === 'string'
        ? data.replace(JSON_TOKEN, (token, numericToken: string | undefined, suffix: string) => {
            if (
              numericToken === undefined ||
              suffix.endsWith(':') ||
              /[.eE]/.test(numericToken) ||
              Number.isSafeInteger(Number(numericToken))
            ) {
              return token;
            }
            return `"${numericToken}"${suffix}`;
          })
        : data;

    const result = transforms.reduce<unknown>(
      (value, transform) => transform.call(this, value, headers, status) as unknown,
      exactData
    );

    // Axios may return the original text on a JSON syntax error. Keep it byte-for-byte.
    return result === exactData ? data : result;
  };
}
