import { lookup as dnsLookup } from "node:dns";
import type { LookupAddress } from "node:dns";
import { request as httpRequest } from "node:http";
import type { IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";
import type { LookupFunction } from "node:net";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

/**
 * True for addresses that are not on the public internet: loopback, private ranges,
 * link-local (which includes cloud metadata services), carrier-grade NAT, and unspecified.
 */
export function isPrivateAddress(address: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  const ip = mapped?.[1] ?? address;
  if (isIP(ip) === 4) {
    const [a = 0, b = 0] = ip.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  const lower = ip.toLowerCase();
  if (lower.startsWith("::ffff:")) return true; // mapped form that did not parse above
  return (
    lower === "::" ||
    lower === "::1" ||
    /^f[cd]/.test(lower) || // unique local fc00::/7
    /^fe[89ab]/.test(lower) || // link-local fe80::/10
    lower.startsWith("ff") // multicast
  );
}

export interface RawResponse {
  status: number;
  location: string | null;
  contentType: string;
  /** One entry per X-Robots-Tag header line. */
  xRobotsTag: string[];
  body: string;
}

export interface RequestOptions {
  userAgent: string;
  /**
   * The one host that may be a private address: the site the user asked to audit, which can
   * be a local development server. Every other host must resolve to a public address.
   */
  trustedHost: string;
  maxBytes: number;
  timeoutMs: number;
  /** Return false to skip reading the body (it is drained and discarded). */
  wantBody: (contentType: string) => boolean;
}

const hostOf = (url: URL) => url.hostname.replace(/^\[|\]$/g, "");

/**
 * One HTTP request, no redirects followed. The address check runs inside the DNS lookup the
 * connection itself uses, so the address that was checked is the address that is connected to.
 */
export function requestOnce(target: string, options: RequestOptions): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    let url: URL;
    try {
      url = new URL(target);
    } catch {
      reject(new Error("not a valid address"));
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      reject(new Error(`unsupported protocol ${url.protocol}`));
      return;
    }
    const host = hostOf(url);
    const trusted = host.toLowerCase() === options.trustedHost.toLowerCase();
    // A literal IP address never goes through the lookup, so it is checked here.
    if (!trusted && isIP(host) && isPrivateAddress(host)) {
      reject(new Error("blocked: private network address"));
      return;
    }
    const guardedLookup: LookupFunction = (hostname, lookupOptions, callback) => {
      dnsLookup(hostname, { ...lookupOptions, all: true }, (error, addresses) => {
        const list = addresses as LookupAddress[] | undefined;
        if (error || !list?.length) {
          callback(error ?? new Error("no address found"), "", 0);
          return;
        }
        if (!trusted && list.some((entry) => isPrivateAddress(entry.address))) {
          callback(new Error("blocked: resolves to a private network address"), "", 0);
          return;
        }
        if (lookupOptions.all) callback(null, list);
        else callback(null, list[0]?.address ?? "", list[0]?.family ?? 4);
      });
    };

    const send = url.protocol === "https:" ? httpsRequest : httpRequest;
    const req = send(
      url,
      {
        method: "GET",
        lookup: guardedLookup,
        headers: {
          "user-agent": options.userAgent,
          accept: "text/html,application/xhtml+xml,*/*",
          "accept-encoding": "gzip, deflate, br",
        },
      },
      (res: IncomingMessage) => {
        const contentType = String(res.headers["content-type"] ?? "");
        const done = (body: string) =>
          resolve({
            status: res.statusCode ?? 0,
            location: res.headers.location ?? null,
            contentType,
            xRobotsTag: res.headersDistinct["x-robots-tag"] ?? [],
            body,
          });
        const redirect = (res.statusCode ?? 0) >= 300 && (res.statusCode ?? 0) < 400;
        if (redirect || !options.wantBody(contentType)) {
          res.destroy();
          done("");
          return;
        }
        const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const decoder =
          encoding === "gzip" || encoding === "x-gzip"
            ? createGunzip()
            : encoding === "br"
              ? createBrotliDecompress()
              : encoding === "deflate"
                ? createInflate()
                : null;
        const stream = decoder ? res.pipe(decoder) : res;
        const chunks: Buffer[] = [];
        let size = 0;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          done(Buffer.concat(chunks).subarray(0, options.maxBytes).toString("utf8"));
        };
        stream.on("data", (chunk: Buffer) => {
          chunks.push(chunk);
          size += chunk.length;
          // Stop reading at the cap instead of buffering an unbounded body.
          if (size >= options.maxBytes) {
            finish();
            res.destroy();
          }
        });
        stream.on("end", finish);
        stream.on("error", (error: Error) => (finished ? undefined : reject(error)));
        res.on("error", (error: Error) => (finished ? undefined : reject(error)));
      },
    );
    // Two limits: the socket going quiet, and the request as a whole. Without the second, a
    // server that sends a byte every few seconds could hold the audit open indefinitely.
    req.setTimeout(options.timeoutMs, () => req.destroy(new Error("timed out")));
    const deadline = setTimeout(() => req.destroy(new Error("timed out")), options.timeoutMs * 3);
    req.on("close", () => clearTimeout(deadline));
    req.on("error", reject);
    req.end();
  });
}
