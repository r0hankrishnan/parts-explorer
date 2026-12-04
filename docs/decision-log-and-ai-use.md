# Decision log and AI-use record (for the synopsis and case studies)

The assignment requires that "any AI use must be credited. AI use for any part other than programming must be accompanied by the exact prompt used. All design ideas must be your own."

How we used AI in the planning chat: Claude reviewed our requirements and research, checked numbers and facts, and laid out options with tradeoffs. **The team made every design decision** below; the "Options" column shows what was on the table.

## AI prompts (exact text)
**Prompt 1 (planning chat, Claude, Dec 4 2026). Used for: requirements review, style guide, screen list, repo and build plan.**

> We're building the Bearing Fit Explorer for our final project, and I have about 4.5 hours before our TA meeting, where the TA will use the app themselves. Please read every doc in this project first, especially `claude/prototype-handoff.md`, the Technical Requirements Draft (updated today), `claude/catalog.json`, the wireframe image, the user interviews and the background research. I'm not a mechanical engineer; `claude/glossary.md` explains the terms.
> Work through these steps with me in order. Finish each one, get my OK, and save the result as a project doc before moving on:
>
> 1. Requirements and style guide. Check the requirements for gaps, contradictions, or anything the TA could poke holes in. Help me decide the open icon question (Carbon vs. lucide). Also walk through the style guide decisions with me so we can make sure it is sufficiently broad (covers more than just fonts and colors). Then write the final style guide as a doc: every token, which component uses what, and the rules.
> 2. Screen list. From the wireframe and the scenario, list every screen and state: empty, loading, error, conflict, nothing fits. Note what each element does and which requirement it satisfies. Flag anything the TA might try that we haven't covered. We should have a detailed screen list from this, including adding screens if the discussion goes that way.
> 3. Project setup and style enforcement. Plan the repo, starting from our existing code (`parts-explorer.zip`, described in the handoff), not from scratch. I want the style guide enforced deterministically: lint rules that reject any color, font, size or icon outside the tokens, plus tests. Include the CLAUDE.md contents and the exact checks to run after every change. I will also likely want some changes to the way the 3D and 2D models look so have the artifact ready for me to reference.
> 4. Build plan for Claude Code. 5–7 phases in order, each small enough for one session, each with a copy-paste prompt and a concrete done check: named Vitest tests for every number in the requirements, or a specific thing to click. Put the riskiest parts first (the 2D drag, weights, Try). Include what to cut first if I fall behind, and the deploy steps for GitHub Pages.
>
> Be direct about tradeoffs and time. Ask me questions when something is genuinely my call, but don't stall on things with an obvious default. Every design decision should trace back to our research or requirements, because I have to defend all of them. Add documentation that will be required in my individual and team final outputs as required by the project description document (synopsis report, individual case study report).

**Follow-up answers given in the chat (exact text):**
- Step 3 review: "I think this is fine for now. One thing is that the looks of the diagrams should be moderately adjustable (as it seems pretty easy to implement) in some type of hidden away settings panel. Tho it should be a format in which the sliders and review pane of changes are both visible at the same time so I don't have to make a change with the slider then scroll up to see what changed)." 
- Shaft input question: "How realistic to the engineering scenario is 7 standard sizes? I'm not a mechanical engineer but I wonder if that would feel limiting? If we have bearings for 15, why wouldn't they work for 11?"
- Then: "Ok do Any number + explain but we must avoid having long wordy copy in the app. It should be intuitive and easy to see and understand. Also really make sure this is correct. I don't have the expertise to fact check this but the TA might and I won't really be able to say much other than "we tried to research the process online and came to this decision"."

*(Add later prompts here, and every Claude Code prompt from the build plan, under "programming". Programming prompts need credit but not the exact text; keeping them is still good practice.)*

## Decisions
| # | Decision | Options considered | Chosen by | Why (source) |
|---|---|---|---|---|
| D1 | Icon library: IBM Carbon | Carbon; keep lucide | Team | Designed to pair with IBM Plex (our type); avoids the default "AI app" look; all icons we need exist (checked in v11.93) (R2) |
| D2 | 3D stays plain three.js; R5 reworded | Reword; port to react-three-fiber | Team | Already works; a port costs ~1 h and adds bug risk before the demo (R5, handoff) |
| D3 | Shaft accepts any number and explains non-standard sizes in one line with "Use 10 mm / 12 mm" | 7-size dropdown; free field + explanation | Team (after asking whether a fixed list would feel limiting) | Beginners start with one known dimension and don't know the standard sizes (I1); teaches the real rule (NSK bore codes; creep from loose fits); team asked for very short copy |
| D4 | Width set by a number field **and** a second drag handle | Field + handle; field only | Team | Wireframe shows "gap" and "length"; R3's 6301 "2 mm too wide" needs a changeable width; direct manipulation (B6) |
| D6 | First run opens on Alex's example (12 / 28 / 10) with a hint strip | Example loaded; empty canvas; empty + "Load example" | Team | Scenario starts mid-task with a known shaft (SC, I1); TA can explore immediately; matches requirement test values (R3, R7) |
| D7 | Removed the old Setup screen; added Crash fallback (S4); catalog links say "series page" when not exact | — | Team accepted defaults | Wireframe has no Setup screen; no blank screens in the demo; R7 Dec 4 link note |
| D8 | The 3D cutaway closes in Right/Left views | Close in end views; always cut | Team | R5 asks for circles inside circles in the Right view; a cut ring reads as an arc |
| D9 | Drawing look adjustable in a tucked-away "Drawing settings" panel that replaces the tray while open, so the controls and the drawings are visible together | Panel beside the views; modal; no settings | Team | Team request: adjust the look without scrolling back and forth to check each change. Drafting conventions differ (hatch, lower-half view, cutaway), so users can match what they know from CAD (I1, I2 use SolidWorks). Status colors stay fixed so meaning never changes (R2, R6). |
| D10 | While dragging, the handle follows the cursor exactly; values round to whole mm; the handle snaps on release | Snap during drag; no snapping | Team accepted default | Snapping during drag lags the cursor by up to ½ mm (≈4 px at 1920 px), failing R4's 2 px; whole-mm values keep the list, tests and the "3 mm more" scenario (SC) clean |
| D11 | Hovering a bearing card (or focusing its Try button) previews it in the drawing after 150 ms as a dashed ghost, in 2D and 3D; Try still commits | Preview on hover; Try / drag only | Team request (Dec 4) | Reverses the "delete hover-preview code" line in docs/repo-setup.md: the team wanted to see a bearing in place before committing. Preview-only, so nothing changes until Try: no fix panel, no weight change, no "New" clearing. Dashed and unfilled so it never reads as the tried bearing; the 150 ms delay stops flicker while the pointer crosses the list. Touch and pen don't preview (no hover). In 3D the preview renders like a tried bearing (no transparency yet). |
| D12 | 3D conflict look: bearing rings stay steel; only the overlap is colored, solid conflict amber, and it pulses softly while the mouse is on it | Full amber rings; tinted steel; new red overlap token; see-through housing | Team (Dec 4, from a reference render) | Full amber rings hid where the problem was and the see-through overlap flickered (z-fighting on shared faces). Steel looks like the real part and puts the color only where the parts collide. Amber, not red, so conflict keeps one color across the app (style guide principle 2); no new color token. The pulse is hover-only, so it isn't attention-seeking; new token `--dur-pulse`. The see-through housing was not taken (§2.9 transparency rule). |
| D13 | Clicking a bearing card chooses it (same as Try); drag onto the drawing still works but has no grip or hint | Click + hidden drag; remove drag (amend R4); click and remove Try (amend R4, R6) | Team (Dec 4) | Dragging into the drawing wasn't discoverable. Click matches hover-to-preview (D11): hover shows it, click keeps it. R4's drag-and-drop and R6's Try button stay, so no requirement changes. |
| D14 | Choosing a bearing rated below the load opens a load panel listing up to 3 stronger bearings for the shaft and the space each needs, with Use | Card line only; fix panel that grows the space | Team request (Dec 4) | A space change can't make a bearing stronger, so a fix line like the dimension fix would mislead; the real fix is a bigger bearing, which needs more room. Ratings come from catalog Cr; this stays a screening hint (disclaimer). |
| D15 | CAD import and export in the top bar: export SolidWorks equations (.txt), a parameters CSV and a DXF section; import the .txt or CSV with a summary before applying; new Carbon Export icon (18 icons, R2 list amended) | STL mesh; STEP or native CAD import (needs a large new library); pasted text; toolbar placement; text-only Export | Team (Dec 4) | Interviewees model in SolidWorks (I1, I2) and moving numbers by hand between the catalog and CAD was a gap (screen list, Copy ID). Global-variable equations drive a parametric model directly; CSV covers Fusion and Onshape; DXF gives a 1:1 sketch. Import reads dimensions only, shows what it will change and uses the app's own limits. No new dependencies. |
| D16 | With no bearing chosen, Drawing settings draws a sample bearing (fits / doesn't fit) | Draw nothing; ghost outline; pick a bearing first | Team (Dec 4) | Most settings change how a bearing looks, so with nothing chosen they had no visible effect. The sample is display only so the workspace state never changes behind the user's back. |
| D5 | Gaps G1–G9 resolved by default | see requirements-review.md | Team accepted defaults | see requirements-review.md |

## What the synopsis needs (checklist; assignment PDF)
- [ ] One-paragraph reflection: schedule, what slipped, scope management, what we'd do differently. *(Draft material: the Dec 4 catalog expansion and the 2D drag fix came late; we cut or kept items using the build plan's cut list.)*
- [ ] User summaries and representations (the interview summaries and the three needs; add a persona or empathy map if we have one)
- [ ] Sketches, labeled by member (at least 2 each)
- [ ] Lo-fi prototype image (low fidelity prototype.png)
- [ ] All AI prompts with labels (this doc)
- [ ] Links: narrated hi-res demo video; slides; **public** GitHub repo parts-explorer (with ATTRIBUTION.md); deployed Pages link. Check each link in a private window.

## What each individual case study needs
- My contributions (named), with before/after images
- Process: research → sketches → wireframe → hi-fi → requirements → build, with *my* decisions called out (use this table, citing the D# rows I owned)
- AI use: which tool, what for, the prompts (this doc)
- Outcome: screenshots, link, what I'd change
- Due Dec 7 (Gradescope), plus the team dynamics questionnaire by Dec 7 at 11:59 PM
