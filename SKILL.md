---
name: pouri-report-v2
description: Generate a Korean Four Pillars life report and 2027 new-year fortune from birth information, with precise Daewoon, Sewoon and Wolwoon calculations and a Pouri-inspired A4 PDF deliverable.
---

# Pouri-aligned Four Pillars report and PDF

Use this skill for requests for an 인생 리포트, 신년 운세, or both from a person's name, gender, birth date and birth time.

## Input

Normalize the user's input to `references/input-schema.json`. Required facts are name, gender (`M` or `F`), calendar type (`SOLAR` or `LUNAR`), birth date, birth time and time zone. Ask for missing or ambiguous facts. The shorthand `이름/M/1991.02.07/02:50/Asia-Seoul` is interpreted as a solar birth unless the user says otherwise. Use `targetYear: 2027` for the requested new-year report.

## Calculation

Run `node scripts/generate-report.mjs INPUT.json REPORT.json`.

The bundled `lunar-javascript` 1.8.3 implementation converts lunar dates, applies solar-term boundaries, returns the four pillars, and calculates visible and hidden five-element evidence. Daewoon uses the common gender and year-stem direction rule with a minute-based interval to the relevant Jie term. Sewoon includes the target year and adjacent years. Wolwoon includes all twelve target-year entries with both calendar labels and Saju month pillars.

Keep `evidence.sect` and the calculation convention in the output. Do not invent a pillar when the input is incomplete.

## Report structure

Preserve the observed Pouri-aligned chapter order.

- Life report uses `PART I` through `PART IV` and `VIP들이 물었던 8가지 질문`.
- New-year report uses `총운`, `재물운`, `애정운`, `직장·명예운`, `건강운`, `인간관계·가족운`, `월별 운세`, and `편지·행운`.
- Keep Korean labels and period terminology from the generated JSON. Use concrete, reversible recommendations.
- Life report chapters also carry a short hero introduction, three chapter highlights, and structured section subsections. Each main section has a lead, three small subheadings, `사주에서는` evidence and `요약하자면` text. The last chapter is `마지막 편지`.
- New-year chapter records keep the public TOC's item order in `detailItems`. The overall chapter has five items and topic chapters preserve their score, timing, caution and action items.
- Include a `나의 운세 지도` radar section with five readable axes. Explain the strongest and weakest axes in one sentence each.
- For life-report sections, render `사주에서는` evidence and a short `요약하자면` paragraph when those fields exist. Use the calculated 십성 and 신살 as supporting clues, with a plain-language meaning beside each term.
- Keep machine-readable `code` values inside JSON for downstream use, but never print section codes such as `MANSE` or `SELF_STRENGTH` in the user-facing report or PDF.

Private Pouri prose, scores and internal calculation code are unavailable. Match the observed information architecture and presentation cues. Do not claim official Pouri output or identical private scoring.

## Pouri-like writing tone

Read [references/tone-guide.md](references/tone-guide.md) when writing the report or PDF. Use the user's name naturally and explain each specialized term the first time it appears. Start sections with a warm observation, then connect it to an everyday situation and one small action the reader can try. Prefer short paragraphs with a blank line between the observation and the advice.

Use approachable Korean endings such as `~해요`, `~좋습니다`, and `~함께 살펴볼게요`. Keep the reading personal and reassuring while leaving room for choice. Avoid raw JSON, unexplained elemental symbols, repeated abstract nouns, commands without context, and claims that a fixed event will certainly happen. Replace a warning with a practical signal and a manageable response.

## PDF deliverable

When the user requests a report or a PDF, generate the JSON first and then run `node scripts/generate-pdf.mjs REPORT.json OUTPUT.pdf`.

The PDF renderer uses the bundled `scripts/build-pouri-pdf.mjs` template and local headless Chrome. It creates an A4, 12-page report with a dark coffee cover, cream and sand pages, gold accents, rounded cards, tables, a five-axis 운세 레이더 차트, `사주에서는` evidence blocks and `요약하자면` summaries. The page plan and palette are documented in [references/pdf-design.md](references/pdf-design.md). Review the resulting PDF visually when the environment provides a PDF renderer. If Chrome is unavailable, keep the generated HTML path from the error and report the dependency clearly.

## Interpretation and safety

Present the result as a reflective reading based on the supplied birth information. Do not present it as certain prediction or verified fact. Do not use it as the sole basis for medical, legal, employment, housing, credit or financial decisions. Do not transmit birth information, credentials, phone numbers or payment information to Pouri or another external service.

## Output

Write natural Korean with short headings. Include the input facts, four pillars, evidence, Daewoon, Sewoon, Wolwoon, life report, 2027 report and the calculation limitation. When a PDF is requested, link the final PDF artifact and mention that the visual structure is Pouri-inspired rather than an official copy.
