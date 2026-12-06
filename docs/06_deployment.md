# Deployment and launch

## Hosting platforms (all must use HTTPS)

The InfinityFree document root is `htdocs`. The student restored index.html. Phase 10C verified the portfolio over trusted HTTPS in both engines.

## Public URL

The student verified the address in Chrome on 2026-12-06. Phase 9 confirmed trusted HTTPS in Chromium and Firefox. Phase 10A last measured four matching files and a different favicon. Phase 10B recorded the availability failure. Phase 10C confirmed recovery and again matched four files. The favicon’s decoded pixels match exactly. [Public portfolio](https://imnotakomkommer.gamer.free/) · [Latest run](evidence/phase10c/hosted/results.json)

## Release tag

The `v1.0` release tag and fresh tagged checkout check are pending.

## Launch date

The student reported uploading the Phase 8 candidate for Phase 9 verification on 2026-12-06. Hosted availability was verified again on 2026-12-06. Final binary acceptance remains pending.

## Final candidate upload

The student reported uploading the five manifest files to InfinityFree `htdocs`. Phase 9 verified the bytes of all five local files and four live files. The Phase 10C File Manager capture shows all five files directly in htdocs and lists the favicon at 304 bytes. [Deployment manifest](evidence/phase8/deployment-manifest.json) · [Reproduction commands](evidence/phase9/README.md#reproduce)

Keep the documentation, evidence, local references and submission metadata outside the web root. The verification script compares every asset to the manifest and reruns the hosted matrix after the icon is corrected. [Phase 9 runner](evidence/phase9/check.cjs)

## Screenshots

- The Chrome security panel shows a secure connection for `imnotakomkommer.gamer.free`. [Security panel](<evidence/deployment/Снимок экрана 2026-12-06 125743.png>)
- The Chrome certificate viewer shows subject common name `gamer.free`, issuer common name `ZeroSSL ECC DV SSL CA 2`, and issuer organization `ZeroSSL GmbH`. The validity dates are 2026-11-04 through 2027-02-03. [Certificate viewer](<evidence/deployment/Снимок экрана 2026-12-06 125755.png>)
- Phase 9 captured 12 hosted desktop and mobile screenshots in the three languages. [Hosted screenshots](evidence/phase9/screenshots/)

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

### Phase 9 acceptance after the student upload

Chromium 158.0.8127.108 and Firefox 159.0 received HTTP 200 for each direct file and agreed on the returned sizes and SHA-256 hashes. All five local files match the frozen manifest. The live `/` also matches `index.html`.

| File | HTTP in both browsers | Expected bytes | Hosted bytes | Hash match |
| --- | --- | ---: | ---: | --- |
| `index.html` | 200 | 10,834 | 10,834 | Yes |
| `styles.css` | 200 | 10,931 | 10,931 | Yes |
| `site.js` | 200 | 3,276 | 3,276 | Yes |
| `translations.json` | 200 | 15,428 | 15,428 | Yes |
| `favicon.png` | 200 | 220 | 304 | No |

The expected favicon SHA-256 is `21d77bd3f4cf941a0bb0f3fe487bffc6f79b7897e0d7b5ee2ed1417f48887d69`. The served PNG returned `bdbb28e70290b2305cfa475193342145ddeb57375b997f24f14e22d254961cf4` on both canonical and cache-busted requests, the same hash observed in Phase 8. The runner used new browser contexts and no-store fetches. It recorded the InfinityFree protection bootstrap separately from the actual file responses. The reason the live favicon still differs is unconfirmed. [Per-browser sizes and hashes](evidence/phase9/results.json)

The browser matrix passed across English, Russian and Kazakh at all six widths in both engines. GitHub opened with HTTP 200 in both browsers, and the approved mailto recipient and localized privacy text were verified programmatically. A native draft recipient observation is still needed for T-07. [Hosted test record](04_testing.md#phase-9-hosted-acceptance)

### Phase 10A follow-up

The student reported replacing the favicon. The read-only verification on 2026-12-06 retrieved all five resources over trusted HTTPS in Chromium and Firefox. Each returned HTTP 200, and the live favicon still returned 304 bytes and the earlier SHA-256. T-89 records the mismatch. The student also confirmed the native draft showed the published recipient and was closed unsent. [Follow-up hashes](evidence/phase10a/hosted-parity-probe.json) · [Manual observation](evidence/phase10a/manual-observations.md)

### Phase 10B browser verification

The subsequent Phase 10B browser probe timed out before reaching the introduction. The full hosted checker then recorded a successful bootstrap response, a redirect and an InfinityFree HTTP 403 page in both engines. The reason remains unconfirmed. No new portfolio bytes or functional results were obtained. All five local files still match the frozen manifest. [Initial probe](evidence/phase10b/initial-probe.json) · [Hosted checker](evidence/phase10b/hosted/results.json)

### Command-line preflight history

- `Resolve-DnsName -Name 'imnotakomkommer.gamer.free' -DnsOnly -NoHostsFile` returned one A record, `185.27.134.143`, from the local resolver. This is a local DNS observation.
- The student reported three `curl.exe` diagnostics on HTTPS, a HEAD request, a GET with verbose logging and a GET restricted to TLS 1.2. DNS resolution, TCP connection, initial TLS negotiation and HTTP request transmission succeeded. All three attempts ended with Schannel error 56 and `missing close_notify`. The earlier GET probe with its response body discarded also ended with error 56 and reported HTTP code `000`. The exact cause of the curl failure remains unconfirmed. Browser HTTPS and the five HTTP 200 responses were verified independently. [Student diagnostic report](../ai/exchange-09.md#exact-prompt)

## Hosting limitations

### Phase 10C recovery

The student reported that index.html was absent from htdocs during the earlier 403 and 404 errors and that they restored the frozen file. Chrome captures show the English homepage, direct index.html, raw stylesheet and all five entries directly in htdocs. File Manager lists the favicon as 304 bytes. [Home](evidence/phase10c/manual-home.png) · [Direct index](evidence/phase10c/manual-index.png) · [Stylesheet](evidence/phase10c/manual-styles.png) · [File Manager](evidence/phase10c/manual-htdocs.png)

Chromium 158.0.8127.108 and Firefox 159.0 verified trusted HTTPS and the restored index. Each returned HTTP 200 for every file and passed all six viewports in three languages. Four files matched the frozen manifest byte-for-byte. The favicon hashes remained the same as the Phase 9 measurements above. Direct and cache-busted requests in both browsers returned the same PNG. Its decoded RGBA bytes match the frozen icon at every pixel. The cause of the binary difference is unconfirmed. [New HTTP statuses and hashes](evidence/phase10c/hosted/results.json) · [Pixel evidence](evidence/phase10c/pixels.json)

Phase 10C verified a reachable portfolio and a successful hosted behavior matrix. T-12 remains open on the favicon file hash. T-07 passed through the Phase 9 browser checks and the student's native draft confirmation. The tagged release remains pending. [Outstanding tests](04_testing.md#remaining-tests)

