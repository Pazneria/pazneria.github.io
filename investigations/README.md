# Publishing an investigation

This archive is part of Pazneria’s static site. No database, package installation or separate service is needed. Node 22.12 or newer builds the HTML. GitHub Pages publishes the checked-in files at the root of main.

[All cases](https://pazneria.github.io/investigations/) · [Open questions](https://pazneria.github.io/investigations/open/) · [Resolved](https://pazneria.github.io/investigations/resolved/) · [Template](_template/case.json) · [Contributor prompt](_template/CONTRIBUTE.md)

## Editorial workflow

A contributor prepares one directory. The editor builds the finished publication. Check the latest main branch and open pull requests for existing assignments, then agree on a permanent slug and an unused case number before parallel work. The names open and resolved are reserved.

**Parallel contributors.** Work on a separate branch for each case. Build and test locally. Stage only that case’s source directory and public assets. Leave out index.html, start/index.html, question.txt, neighboring pages, the global search index and any shared edits. Include all ungenerated case files. Open one source-only draft pull request to main and leave it for review. Never merge a source-only contribution directly to main. The editor can take the two directories from their pinned commits, build once on current main and open one integration PR with sources and generated pages. Review the contributing work before building. Check that every source path and byte made it into the integration. After publication, close the superseded draft PRs with a reference to the integration, if authorized. This route avoids conflicting generated files even when both authors finish together.

**Editor.** Rebuild with Node and run the full suite as below. Check privacy, credits and evidence for each new article, including every file inside every archive. No private drafts, addresses, messages, request IDs, machine paths or hidden metadata. In the pull request, record exactly which checks were done, any unverified sources, missing rights and changes from the research notes. Never contact institutions as a publishing side effect. Review any new interactive code. Merge only when authorized, verify the Pages build, open the public links and recheck responsive behavior. Never commit an unreviewed source branch just to preview it.

## What belongs in each view

- **All cases** includes every published case. **Open questions** is curated. Include an unsolved question worth another independent attempt. **Resolved** means the authors consider the original question answered. Receipt, review and formal confirmation are separate. Select `outcome` from `open`, `resolved` or `unlisted`. The last appears only in All cases. A side discovery can stand on its own even when the main question is open.
- Write `question` as the original, neutral question. For an open case add `brief.context` and `brief.sources` as pairs of neutral label and one-based bibliography index. An optional `brief.image` and `brief.alt` can present an unannotated record. The generator emits a separate /start/ page and question.txt. Give a new thread **only the question.txt contents**, preferably in a fresh context, until it has recorded its own assessment. The interface cannot isolate a model from public search results, memory or information inherent in the original source. Never put previous findings, methods, favored candidates, research gaps or suggested approaches in the brief. Inspect filenames, labels and link destinations for accidental clues.
- `attempts` is a chronological list of serious investigations, each with date, model, short summary and a distinct immutable report filename. Use a full model name only when documented. “ChatGPT” alone means the specific version is unverified. An edit, helper agent or new chart is not another attempt. Describe what was checked and what remained open. Do not diagnose why an attempt failed or predict what a new model can do.
- `actions` uses [label, text] pairs. Show what a reader could check, when waiting is appropriate, who holds the record and how to reach the official public research channel by citation. Avoid personal details. Handle questions of attribution separately from requests for further evidence.
- On resolution, change the outcome and finding, update the evidence and add a dated update. Preserve the original question, brief, past reports, URLs and attempt entries. Only change the review state on documentary evidence. Leave unrelated uncertainties visible.
- For case-specific visual tools use an `instrument` block with a lower-case `name` such as `lens`. Supply lens.inc.html (a trusted, self-contained HTML fragment with a useful static state), lens.css (scoped styles) and lens.js (ES module). See [Elmwood](elmwood/) for a working example. The build inlines the markup and loads the stylesheet and module only on that article. Treat all three as reviewed site code. Do not paste external markup. Avoid trackers, unsafe HTML, remote embeds and third-party runtime dependencies. Use unique IDs and descriptive controls, keep the fallback informative and make the math testable.


## Add a case

1. Copy this directory’s `_template` folder to `investigations/your-permanent-slug/`. Use lower-case letters, digits and hyphens. Never reuse a published number or change the slug. Folders beginning with an underscore are ignored by the generator. They are still public Git files. Keep private material out of this repository entirely.
2. Edit `case.json`. Replace the invalid placeholder 0 with the assigned, unused positive integer id. Also replace every example date, name and link. Supply a compact landscape cover, ideally about 900 × 540, and an unmarked inspection image in this directory. Keep filenames simple. Describe crops and alignment work. Use actual source imagery and link to the archive master. Put optional PDFs, text editions and replication ZIPs here too.
3. From the repository root run `node build.mjs`, then `node --test tests/*.test.mjs`. Run the build again to confirm the output is stable. A new case automatically gets a page, the archive card, filters, search entries, source anchors and next-case links. Order follows publication date then descending id. Search and paging state live in the URL. There are twelve results per page.
4. Serve the root locally with `python -m http.server 5196 --bind 127.0.0.1`. Review phone and desktop widths, keyboard controls, image positions at each zoom, citations, links and downloads. Check site search with the slash key. Compare the numbers in each graphic against the deposited data. Extract every package into a fresh directory and run its checks.
5. For an individual publication or the final editorial integration, commit sources, assets and generated files together, including any changed neighboring pages and `assets/js/investigations.js`. Review the diff in a pull request. After merge, check the live URLs on https://pazneria.github.io/investigations/ and the linked downloads.

## Fields and evidence

- The article title, card description, lead and credited authors are public. The shared byline assumes a collaboration between Jordan Moren and ChatGPT. Do not apply it to other work. Use `period` for the record or event. Use YYYY-MM-DD in `published` and `updates` for the investigation itself. Tags are search terms.
- Use one research finding from **Open**, **Under investigation**, **Inconclusive**, **Proposed identification**, **Independently confirmed** or **Officially corrected**. Use **Independently confirmed** only for actual independent confirmation.
- Record the institution separately. Options for `review` are **Not submitted**, **Submitted for review**, **Under review**, **Response received**, **Independently confirmed**, **Officially corrected** and **Declined**. A receipt supports submission. It says nothing about agreement. Say exactly which claim was submitted in `notice`. Use the public decision or corrected catalog entry as a source when changing status. Preserve prior findings in a dated update.
- For a documented exchange, add an optional `reviewEvents` array of objects with `date` (YYYY-MM-DD) and `summary`, oldest first. These entries appear in Research history without counting as attempts. The card shows the institution and current review status, and the article links to the history with the latest event date. Keep `institution` specific to the claim under review. Paraphrase the exchange and omit personal details. Update `review`, `notice`, `actions` and `updates` separately. See case 001.
- Append new files to `downloads` without replacing earlier editions. An optional `downloadNote` below the links accepts numbered references to sources. Python scripts retain their filenames so embedded commands keep working. For submitted code saved as text, list filenames in `keepNames` and check the published files against the sent versions.
- When a new line of inquiry needs its own finding and review history, give each case the other’s numeric `companionId`. The build checks both directions and adds a permanent link beside the review history link. Add a `{"type":"companion"}` block where the narrative branches. See cases 001 and 010.
- For `sources`, use an ordered array of objects as in the template, or a filename such as `sources.json` containing that array. A reference like `[3]` links to the third entry. Use separate brackets for multiple entries. Stick to HTTPS, stable identifiers and exact page numbers. Strings are plain text. HTML is escaped.
- Each chapter has a unique lower-case anchor id, a heading, an optional short contents label and an ordered array of blocks. The renderer adds findings, reports, updates and bibliography. Avoid reserved ids such as record, top, findings, sources and source-N.
- The original, and any additional photo block, can supply spots as arrays of label, pixel x, pixel y, desired visible width in image pixels and an explanation. Measure from the upper left of the served image. Set `wide` to true at case level for an exceptionally wide original.
- Each download is a pair of filename and label. Format and file size are calculated automatically. Use .txt for raw text to avoid Markdown conversion on GitHub Pages. Offer a report with uncertainty, a reproducible procedure and a compact data package where possible. Check rights, metadata, scripts, filenames, embedded paths and archive contents for personal details before staging anything. Keep correspondence, addresses, screenshots of receipts and tracking identifiers private.

## Linked research notes

Use a note for a narrower question that grows out of a chapter. Keep the parent case number, original attempts, reports, neutral brief and replication files intact. If someone takes a fresh run at the original question, use the attempts list instead.

1. Copy the structure of `greenwich-moon/sections/` into a new subdirectory of the parent case. Use a unique lowercase slug, excluding `start`. Supply `note.inc.html` for the body and a scoped `note.css`. The site supplies the heading, byline, downloads and navigation. Use relative links for the note’s own assets. Review fragments as trusted HTML. Keep scripts and embeds out of the fragment.
2. Add an object to `notes` in the parent `case.json` with `slug`, the parent `chapter` id, `date`, `title`, `description`, `image`, a `scope` statement for the download collection and a `downloads` array of filename and label pairs. All filenames are relative to the note directory. An optional `replay` filename points to a standalone interactive document. Offer an offline copy in downloads if it is self-contained.
3. Add a dated update and revise any stale conclusions. Verify the opening link, chapter link, independent brief, note, replay and downloads. The build generates the nested index and includes the note title in parent search. Never publish a working archive wholesale. Use an explicit public file list, an updated manifest and a tested entry point.

## Optional blocks

Insert an object like one of these among the paragraphs in a chapter. The numbers below only illustrate the schema.

```json
[
  {"type":"photo","src":"detail.jpg","alt":"View of the inscription","caption":"Credit and context","spots":[["Inscription",240,190,360,"Look along the edge."]]},
  {"type":"timeline","rows":[["1900","Event with a supporting source.[1]"]]},
  {"type":"compare","size":[1200,800],"images":[["left.jpg","Original"],["right.jpg","Registered copy"]],"hint":"Move the divider across the edges.","caption":"Explain how the copies were aligned.","crops":[["Detail",150,200,420,260,"Follow this feature in both images."]]}
]
```

Comparison images must share the same dimensions and coordinate system. Crops supply label, left, top, width, height and a viewing hint. Include unmodified source links and explain any warping. A registration score measures alignment. Give confidence separately.

The specialized weather figures, Colorado map and Mount Tom sightline use case-specific datasets and assumptions. Reuse them only with a corresponding model and verified data. Add new figure types in `assets/investigations/build.mjs`, scope the styles and browser code to their own elements, render a static starting state, and add regression tests. Archive banner art and the skyline link refer to the Colorado case.
