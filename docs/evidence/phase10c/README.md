# Hosted recovery evidence

The student reported restoring the missing index.html from the frozen source. The four manual Chrome and File Manager screenshots were located in the student's Screenshots folder and copied here. They show the [homepage](manual-home.png), [direct HTML](manual-index.png), [stylesheet](manual-styles.png) and [htdocs listing](manual-htdocs.png).

The unchanged Phase 9 checker ran with certificate validation enabled. Its [results](hosted/results.json), [log](hosted/run.log) and [screenshots](hosted/screenshots/) record recovery in Chromium and Firefox. The checker exited with code 1 because the favicon SHA-256 differed. Both browsers passed the hosted behavior, privacy and routine diagnostic checks. To repeat, follow the [hosted runner instructions](../phase9/README.md#reproduce) with a fresh output folder.

An additional no-store Chromium fetch saved the [served PNG](hosted-favicon.png). Its SHA-256 matches both engines’ direct and cache-busted responses. From the repository root, run `python -B docs/evidence/phase10c/compare-pixels.py` with Pillow to reproduce the [comparison](pixels.json). The files differ in length and SHA-256 but have the same dimensions and RGBA values at all 1,024 pixel positions.

The register preserves T-91's 403 failure and earlier parity failures. T-93 records recovery, T-94 records current binary parity and T-95 records pixel equality. T-12 is open on the binary criterion. [Release and hand-in commands](release-commands.md)
