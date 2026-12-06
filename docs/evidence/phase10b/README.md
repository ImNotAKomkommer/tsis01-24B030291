# Final submission verification, 6 December 2026

The certificate-validating Chromium and Firefox [initial probe](initial-probe.json) and [later retry](retry-probe.json) both timed out waiting for the portfolio introduction. Between them, the existing [hosted checker](../phase9/check.cjs) recorded the InfinityFree bootstrap, its redirect and the HTTP 403 error document in both engines. The five local files matched the frozen manifest. Hosted resource comparison, page privacy checks and viewport checks did not start. The Phase 10A favicon measurement remains the most recent successful retrieval. [Full checker results](hosted/results.json) · [Runner log](hosted/run.log)

The saved results omit query parameters from the provider error page’s Google Analytics and Tag Manager requests, including browser session identifiers. Portfolio navigation URLs, provider error URLs and HTTP statuses are retained. The earlier behavior results and failed parity evidence remain in their original phase directories. Run the [Phase 9 reproduction commands](../phase9/README.md#reproduce) using a fresh output directory once the portfolio is available again.

The [student screenshot](chrome-en-400x858.png) shows Chrome responsive emulation in English at 400 × 858 px. Text for Education and the academic topics fits the visible column. The section heading wraps, the content margins are consistent and there is no visible horizontal overflow in this excerpt. T-92 records the visual check. T-90 records the independent desktop session. No independent phone or 375 px session was reported.

## Package checks

- All five required submission files exist. The report and slides reflect 89 executed register rows, 83 PASS and 6 FAIL. The prior test rows are preserved.
- All 13 report pages rendered. The four approved reflection sections and each paragraph appeared in order on pages 12–13. Whitespace-delimited body text contains 506 words, excluding headings.
- The 39-page AI evidence PDF rendered. All ten exchange texts and the original prompt matched the printed archive after text normalization, and the embedded originals matched the repository bytes.
- The eight-slide presentation passed package, geometry and font checks. Its slide previews rendered without text overflow. Native PowerPoint playback was not tested.
- The source URL matches Git origin and resolved anonymously to the public main branch. The demo URL matches the frozen manifest. The metadata retains the course keys, student details, group, languages and intended lightweight tag. The platform project link remains unsupplied. The local and remote tag are pending.
- The index had no staged changes. The references are ignored and untracked, and the frozen website source matches the manifest.

See the [manual commit, tag, fresh-checkout and form instructions](release-commands.md).
