# Publishing an investigation

This archive is part of Pazneria’s static site. No database, package installation or separate service is needed. Node 22.12 or newer builds the HTML. GitHub Pages publishes the checked-in files at the root of main.

## Add a case

1. Copy this directory’s `_template` folder to `investigations/your-permanent-slug/`. Use lower-case letters, digits and hyphens. Never reuse a published number or change the slug. Folders beginning with an underscore are ignored by the generator. They are still public Git files. Keep private material out of this repository entirely.
2. Edit `case.json`. Choose the next unused integer id. Supply a compact landscape cover, ideally about 900 × 540, and an unmarked inspection image in this directory. Keep filenames simple. Describe crops and alignment work. Use actual source imagery and link to the archive master. Put optional PDFs, text editions and replication ZIPs here too.
3. From the repository root run `node build.mjs`, then `node --test tests/*.test.mjs`. Run the build again to confirm the output is stable. A new case automatically gets a page, the archive card, filters, search entries, source anchors and next-case links. Order follows publication date then descending id. Search and paging state live in the URL. There are twelve results per page.
4. Serve the root locally with `python -m http.server 5196 --bind 127.0.0.1`. Review phone and desktop widths, keyboard controls, image positions at each zoom, citations, links and downloads. Check site search with the slash key. Compare the numbers in each graphic against the deposited data. Extract every package into a fresh directory and run its checks.
5. Commit sources, assets and generated files together, including any changed neighboring pages and `assets/js/investigations.js`. Review the diff in a pull request. After merge, check the live URLs on https://pazneria.github.io/investigations/ and the linked downloads.

## Fields and evidence

- The article title, card description, lead and credited authors are public. The shared byline assumes a collaboration between Jordan Moren and ChatGPT. Do not apply it to other work. Use `period` for the record or event. Use YYYY-MM-DD in `published` and `updates` for the investigation itself. Tags are search terms.
- Use one research finding from **Open**, **Under investigation**, **Inconclusive**, **Proposed identification**, **Independently confirmed** or **Officially corrected**. Use **Independently confirmed** only for actual independent confirmation.
- Record the institution separately. Options for `review` are **Not submitted**, **Submitted for review**, **Under review**, **Response received**, **Independently confirmed**, **Officially corrected** and **Declined**. A receipt supports submission. It says nothing about agreement. Say exactly which claim was submitted in `notice`. Use the public decision or corrected catalog entry as a source when changing status. Preserve prior findings in a dated update.
- For `sources`, use an ordered array of objects as in the template, or a filename such as `sources.json` containing that array. A reference like `[3]` links to the third entry. Use separate brackets for multiple entries. Stick to HTTPS, stable identifiers and exact page numbers. Strings are plain text. HTML is escaped.
- Each chapter has a unique lower-case anchor id, a heading, an optional short contents label and an ordered array of blocks. The renderer adds findings, reports, updates and bibliography. Avoid reserved ids such as record, top, findings, sources and source-N.
- The original, and any additional photo block, can supply spots as arrays of label, pixel x, pixel y, desired visible width in image pixels and an explanation. Measure from the upper left of the served image. Set `wide` to true at case level for an exceptionally wide original.
- Each download is a pair of filename and label. Format and file size are calculated automatically. Use .txt for raw text to avoid Markdown conversion on GitHub Pages. Offer a report with uncertainty, a reproducible procedure and a compact data package where possible. Check rights, metadata, scripts, filenames, embedded paths and archive contents for personal details before staging anything. Keep correspondence, addresses, screenshots of receipts and tracking identifiers private.

## Optional blocks

Insert an object like one of these among the paragraphs in a chapter. The numbers below only illustrate the schema.

```json
[
  {"type":"photo","src":"detail.jpg","alt":"View of the inscription","caption":"Credit and context","spots":[["Inscription",240,190,360,"Look along the edge."]]},
  {"type":"timeline","rows":[["1900","Event with a supporting source.[1]"]]},
  {"type":"compare","size":[1200,800],"images":[["left.jpg","Original"],["right.jpg","Registered copy"]],"hint":"Move the divider across the edges.","caption":"Explain how the copies were aligned.","crops":[["Detail",150,200,420,260,"Follow this feature in both images."]]}
]
```

Comparison images must share the same dimensions and coordinate system. Crops supply label, left, top, width, height and a viewing hint. Include unmodified source links and explain any warping. A registration score is not a probability.

The specialized weather figures, Colorado map and Mount Tom sightline use case-specific datasets and assumptions. Reuse them only with a corresponding model and verified data. Add new figure types in `assets/investigations/build.mjs`, scope the styles and browser code to their own elements, render a static starting state, and add regression tests. Archive banner art and the skyline link refer to the Colorado case.
