# Deployment and launch

## Hosting platforms (all must use HTTPS)

The portfolio is reachable on InfinityFree over HTTPS. Its document root is `htdocs`.

## Public URL

The student verified the public address in Chrome on 2026-12-06. Browser HTTPS verification passed. The Phase 8 browser probe confirmed the hosted files still differ from the current release candidate. [Public portfolio](https://imnotakomkommer.gamer.free/)

## Release tag

The `v1.0` release tag and fresh tagged checkout check are pending.

## Launch date

The final release date is pending. The student verified the existing hosted site on 2026-12-06.

## Final candidate upload

Upload the five files listed in the Phase 8 manifest directly to InfinityFree `htdocs` using File Manager. Keep the documentation, evidence, local references and submission metadata outside the web root. The manifest lists the exact byte length and SHA-256 of the tested local files. [Deployment manifest](evidence/phase8/deployment-manifest.json)

After upload, rerun the [browser parity probe](evidence/deployment/check-parity.cjs) with certificate validation enabled in Chromium and Firefox. Compare all five hashes to the manifest, then run the full T-12 matrix on the matching hosted release. [Reproduction commands](evidence/phase8/README.md)

## Screenshots

- The Chrome security panel shows a secure connection for `imnotakomkommer.gamer.free`. [Security panel](<evidence/deployment/Снимок экрана 2026-12-06 125743.png>)
- The Chrome certificate viewer shows subject common name `gamer.free`, issuer common name `ZeroSSL ECC DV SSL CA 2`, and issuer organization `ZeroSSL GmbH`. The validity dates are 2026-11-04 through 2027-02-03. [Certificate viewer](<evidence/deployment/Снимок экрана 2026-12-06 125755.png>)

## Checks on hosted site

The student reported these Chrome checks on 2026-12-06.

| Check | Student observation |
| --- | --- |
| HTTPS | Chrome indicated a secure connection. The security panel and certificate viewer screenshots support T-52. |
| Language switching | English was the initial language. Russian and Kazakh loaded, and the student switched back to English. |
| Section navigation | The student verified all eight navigation links. |
| Contact | The student opened the GitHub profile and a native email draft. |
| Mobile | The student verified the initial English mobile layout. The report did not specify a viewport width. |

The screenshots cover the security and certificate views. The functional checks above come from the student's written report. [Student update](../ai/exchange-08.md#exact-hosted-https-update)

A separate read-only Playwright probe ran on 2026-12-06 with certificate checking enabled. Chromium 158.0.8127.108 and Firefox 159.0 loaded the hosted page at `/?i=1`. Both received HTTP 200 for the page, stylesheet, script, language catalog and favicon. The four text responses matched the Phase 6 commit `9d7b10c` byte for byte. The favicon differed from that commit. All five SHA-256 comparisons against the Phase 7B candidate differed in both browsers. [Probe script](evidence/deployment/check-parity.cjs) · [Probe results](evidence/deployment/hosted-parity-probe.json)

The Phase 8 repeat used the same browsers with certificate checking enabled. Both reached the domain and received HTTP 200 for all five files. Each returned the same hosted hashes as the earlier probe. All five differ from the Phase 8 upload manifest, so the parity check T-81 failed. [Phase 8 browser parity](evidence/phase8/hosted-parity-probe.json)

### Command-line preflight history

- `Resolve-DnsName -Name 'imnotakomkommer.gamer.free' -DnsOnly -NoHostsFile` returned one A record, `185.27.134.143`, from the local resolver. This is a local DNS observation.
- The student reported three `curl.exe` diagnostics on HTTPS, a HEAD request, a GET with verbose logging and a GET restricted to TLS 1.2. DNS resolution, TCP connection, initial TLS negotiation and HTTP request transmission succeeded. All three attempts ended with Schannel error 56 and `missing close_notify`. The earlier GET probe with its response body discarded also ended with error 56 and reported HTTP code `000`. The exact cause of the curl failure remains unconfirmed. Browser HTTPS and the five HTTP 200 responses were verified independently. [Student diagnostic report](../ai/exchange-09.md#exact-prompt)

## Hosting limitations

T-12 remains pending. After publishing the final `src/` contents to `htdocs`, confirm exact parity for all five files and complete the hosted desktop and mobile checks in Chromium and Firefox for all locales, glyphs, anchors, assets, contact links and mixed content. The original T-07 still needs confirmation of the draft recipient and the privacy statement in each locale on the final release. The tagged release and independent-user session also remain pending. [Outstanding tests](04_testing.md#remaining-tests)

