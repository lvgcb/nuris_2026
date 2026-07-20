# World View Model

## Competitor weaknesses and a coverage-first product specification

**Status:** Product and technical design proposal  
**Research checked:** 2026-07-20  
**Working name:** World View Model (`WVM`)

---

## Contents

- [1. Executive decision](#1-executive-decision)
- [2. Scope and definitions](#2-scope-and-definitions)
- [3. How to read the competitor audit](#3-how-to-read-the-competitor-audit)
- [4. Competitor and predecessor audit](#4-competitor-and-predecessor-audit)
- [5. Shared failure matrix](#5-shared-failure-matrix)
- [6. WVM design principles](#6-wvm-design-principles)
- [7. Core domain model](#7-core-domain-model)
- [8. Reference architecture](#8-reference-architecture)
- [9. Ingestion and publication pipeline](#9-ingestion-and-publication-pipeline)
- [10. Disagreement and interpretation model](#10-disagreement-and-interpretation-model)
- [11. Causality model](#11-causality-model)
- [12. Coverage, bias, and missingness](#12-coverage-bias-and-missingness)
- [13. User experience](#13-user-experience)
- [14. API and interoperability](#14-api-and-interoperability)
- [15. Governance](#15-governance)
- [16. Licensing and source preservation](#16-licensing-and-source-preservation)
- [17. Security and adversarial resilience](#17-security-and-adversarial-resilience)
- [18. Sustainability](#18-sustainability)
- [19. Delivery roadmap](#19-delivery-roadmap)
- [20. Acceptance criteria](#20-acceptance-criteria)
- [21. Red-team scenarios](#21-red-team-scenarios)
- [22. Principal product risks](#22-principal-product-risks)
- [23. Recommended MVP](#23-recommended-mvp)
- [24. Final positioning](#24-final-positioning)
- [Appendix A. Requirement identifiers](#appendix-a-requirement-identifiers)
- [Appendix B. Granular weakness register](#appendix-b-granular-weakness-register)
- [Appendix C. Release gates and public quality dashboard](#appendix-c-release-gates-and-public-quality-dashboard)

---

## 1. Executive decision

The World View Model should **not** claim to contain “everything that happened on Earth.” That promise is impossible to verify because most events were never observed, recorded, preserved, digitized, or made accessible.

The defensible promise is:

> **WVM is a versioned model of what is known, claimed, observed, inferred, disputed, and still unknown about Earth through time. Every published assertion preserves its evidence, uncertainty, perspective, and revision history.**

This changes the product from an oversized timeline into an **evidence-aware spatiotemporal world model**.

The product must combine capabilities that existing projects keep separate:

1. Deep-time Earth science.
2. Historical geography and changing world states.
3. Human and natural events.
4. Entities and relationships that change over time.
5. Primary and secondary sources.
6. Uncertainty and conflicting interpretations.
7. Hierarchical events, from eras to individual actions.
8. Carefully qualified causal explanations.
9. Continuous ingestion of modern observations.
10. A map, timeline, graph, narrative interface, and open API.

The product moat is not the number of event rows. It is the combination of:

> **multi-scale events + source-level provenance + explicit uncertainty + competing interpretations + reproducible revisions + usable exploration**

---

## 2. Scope and definitions

### 2.1 What WVM should answer

WVM should eventually answer questions such as:

- What was at this location on a particular date?
- What changed between two dates?
- What events occurred here, and at what level of detail?
- Who participated, observed, reported, or was affected?
- Which sources support each statement?
- Which details are uncertain or disputed?
- What did people at the time believe was happening?
- What explanations have historians or scientists proposed?
- Which events may have contributed to a later event?
- What is missing from the record?
- What did the database itself know on a previous date?

### 2.2 What “world” means

The model covers several connected layers:

| Layer | Examples |
|---|---|
| Physical Earth | geology, climate, coastlines, rivers, land cover, natural hazards |
| Biosphere | species, extinctions, migrations, ecosystems, epidemics |
| Built environment | settlements, buildings, roads, ports, infrastructure |
| Political geography | states, administrative units, territorial claims, actual control |
| Society | populations, institutions, cultures, languages, religions, economies |
| Events | disasters, conflicts, elections, discoveries, inventions, construction, births, daily life |
| Knowledge and perception | reports, beliefs, maps, scientific models, propaganda, later interpretations |

### 2.3 What “history” means

WVM must distinguish at least nine kinds of time:

1. **Occurrence time** — when something is claimed to have happened.
2. **Valid time** — when a state or relationship was true in the modeled world.
3. **Observation time** — when a person or instrument observed it.
4. **Source-creation time** — when the source artifact was authored or produced.
5. **Publication time** — when the artifact became available to its intended audience or the public.
6. **Ingestion time** — when WVM received it.
7. **Verification time** — when a reviewer assessed it.
8. **Modeling time** — when an extraction, inference, reconstruction, or synthesis was generated.
9. **Transaction time** — when a database revision became active or was superseded.

This is necessary to answer both:

- “Who governed this place in 1950?”
- “What did WVM believe about that question as of January 2025?”

### 2.4 Explicit non-goals

WVM must not:

- Claim omniscience or historical completeness.
- Present one politically convenient map as objective truth.
- Treat repeated reporting as independent confirmation.
- Let an AI-generated statement silently become a fact.
- Infer causality merely from temporal order.
- Assign one universal “importance score” to all events.
- Reveal sensitive locations or personal information merely because data is available.
- Replace historians, scientists, archives, indigenous knowledge holders, or local authorities.
- Simulate alternate history inside the same graph as evidence-backed history without an unmistakable separation.

---

## 3. How to read the competitor audit

For fairness, each weakness has one or more of three evidence classes:

- **D — documented:** Explicitly acknowledged by the project or its documentation.
- **E — external evidence:** Reported by an independent review or empirical study.
- **A — architectural inference:** A limitation relative to WVM, inferred from the project’s public scope or design. It is not necessarily a failure against that project’s own goals.

`scoped` is a modifier on `[E]`: the external criticism applies to the named study, release, dataset, or period and must not be generalized to an entire project. Combined labels such as `[D/E]` mean both evidence types apply.

The purpose is not to dismiss these projects. Most should become upstream data providers, interoperability partners, or design references.

In this document, **“every weakness” means every material weakness found that matters to a universal world-history model**. It does not claim to enumerate every software defect, moderation incident, or unpublished internal limitation. Appendix B is the granular register; this main section is its readable synthesis.

The linked evidence bases were checked on 2026-07-20 and usually point to the relevant project page, paper, or PDF. Before using an item as a formal public market claim, convert each `[D]` and `[E]` bullet into a WVM-style evidence record with an exact page/section/paragraph locator, archived artifact revision, excerpt hash, and access rights. Appendix B is a research-grade audit register, not a substitute for that claim-level due-diligence pack.

---

## 4. Competitor and predecessor audit

### 4.1 Running Reality

**Relevant sources:** [product description](https://runningreality.com/solutions/), [FAQ](https://www.runningreality.org/docs/about/faq.jsp), [submission policy](https://www.runningreality.org/docs/policy/submissionpolicy.jsp), [independent review](https://worldhistorycommons.org/running-reality)

**What should be reused**

- An explicit “world history model” rather than a collection of unrelated articles.
- A map that can render a particular day.
- Entities such as people, buildings, ships, armies, settlements, and states.
- Editable historical objects backed by cited “factoids.”
- The ability to nest personal, local, and global history.

**Documented limitations**

- Coverage is incomplete and difficult to measure globally.
- Street-level historical fidelity is an aspiration rather than universal coverage.
- Fidelity depends on continued manual data entry.
- The baseline must remain high-level in areas without detailed contributions.
- Most post-2000 border and movable-object events are deliberately excluded.
- Some aggregate geographic data cannot be freely bulk-exported.
- An independent review found that the breadth makes it difficult to know where to begin or find exact information.

**Gaps relative to WVM**

- Starts around 3000 BCE and therefore omits geological, biological, and most archaeological deep time.
- Does not expose a comprehensive coverage ledger showing exactly which places, periods, and domains are missing.
- A factoid-oriented model does not fully separate an event from competing claims about the event.
- Uncertainty, disputed interpretations, source dependence, and retractions are not first-class across the whole model.
- Causal relationships and scholarly arguments are not represented as separately sourced assertions.
- The public experience is map-centric and can become cognitively dense.
- The relationship between evidence-backed history, simulations, alternate timelines, and future scenarios can confuse users unless strictly separated.
- Long-term maintenance depends on a comparatively small contributor and project ecosystem.

**WVM response**

- Add deep-time scientific regimes.
- Publish a live coverage and bias dashboard.
- Separate `Event`, `Claim`, `Evidence`, `Interpretation`, and `Scenario`.
- Make all baseline revisions append-only and reproducible.
- Keep simulations in a physically and visually separate namespace.
- Provide map, timeline, graph, narrative, table, and API views over the same underlying assertions.

---

### 4.2 ChronoZoom

**Relevant source:** [Microsoft Research project page](https://www.microsoft.com/en-us/research/project/chronozoom/)

**What should be reused**

- Logarithmic-style navigation from the Big Bang to individual days.
- A multi-disciplinary “Big History” approach.
- Nested timelines and guided tours.
- A clear acknowledgement that different time scales need different forms of presentation.

**Documented limitations**

- The project is retired and no longer supported.
- It identified data volume, multi-scale precision, content prioritization, cross-device rendering, and scholarly ambiguity as unresolved challenges.
- Date uncertainty, time ranges, multiple interpretations, timeline comparison, and geospatial data were listed as potential future features rather than complete foundations.

**Gaps relative to WVM**

- Primarily a timeline and media canvas, not a geographic world-state engine.
- Curated exhibits cannot establish measurable completeness.
- No continuous modern ingestion and reconciliation loop.
- No first-class event/entity/claim graph.
- No durable model of changing territorial, institutional, or relational state.
- No explicit causal-assertion model.
- Linked media and external resources can decay or disappear.
- The technology and interaction model were not sustained after the research project ended.

**WVM response**

- Retain multi-scale navigation but build it over a stable data and evidence model.
- Use multiple time regimes instead of pretending one linear scale is equally useful everywhere.
- Archive source snapshots when legally permitted.
- Render zoom-dependent summaries from an event hierarchy.
- Treat ambiguity and interpretation as core data, not future UI decorations.

---

### 4.3 TimeMap.org / OldMapsOnline History

**Relevant sources:** [TimeMap overview](https://www.oldmapsonline.org/en/history/about-timemap), [project and launch information](https://www.oldmapsonline.org/en/project/press)

**What should be reused**

- A polished map-first consumer experience.
- A time slider connecting boundaries, regions, rulers, battles, and notable people.
- Linked context that helps users move between people, places, and events.
- Mobile and web accessibility.

**Documented limitations**

- Its public scope is approximately six thousand years of human history.
- The experience emphasizes historical discovery and education.

**Gaps relative to WVM**

- No geological, biological, or pre-urban deep-time layer.
- Emphasis on rulers, borders, conflicts, and notable people creates an elite and political-history bias.
- Summaries and linked context are not the same as a published claim-level evidence graph.
- The public product does not expose a comprehensive per-claim uncertainty, contradiction, or causal-argument model.
- Completeness by region, period, language, and topic is not visible to ordinary users.
- Data access, bulk reuse, and the boundary between open and licensed sources are not central to the consumer experience.
- The product shows a navigable past more readily than it shows how uncertain or contested that past is.

**WVM response**

- Preserve TimeMap’s usability while adding visible evidence and uncertainty layers.
- Offer a “simple first, inspectable underneath” interaction model.
- Display coverage and source diversity beside results.
- Support deep time, everyday history, and non-political domains.
- Make the same data queryable through stable public APIs and versioned exports, subject to source licenses.

---

### 4.4 Historica

**Relevant source:** [technology diary and disclaimer](https://www.historica.org/technology)

**What should be reused**

- AI-assisted extraction from historical text.
- A willingness to document experiments and errors publicly.
- Iterative map correction.
- Researcher-facing tools for adding points and rebuilding local maps.

**Documented limitations**

- The project explicitly does not guarantee the accuracy, completeness, or reliability of its generated maps.
- Sparse and contradictory source data make historical borders difficult to generate.
- AI and generative geometry can hallucinate or produce invalid shapes.
- Place-based border generation performs poorly for colonial borders, sparsely inhabited regions, nomadic societies, and uncertain frontiers.
- Political turmoil produces maps that can be inaccurate or unreadable.
- Different names for the same or nested political entity create entity-resolution problems.
- Manual validation no longer scales with the volume of generated records.
- The automated validation system is still developing.
- Some borders are inferred algorithmically between known points rather than directly attested by sources.
- Temporal resolution varies by era because older history has less evidence.

**Gaps relative to WVM**

- AI-generated outputs risk looking more precise than their evidence.
- A polygon-generation pipeline can hide the distinction between claimed territory, effective control, cultural influence, and algorithmic interpolation.
- The system remains primarily a historical political map rather than a complete event and evidence graph.
- AI extraction, map inference, human correction, and source assertions need separately visible provenance.
- Public governance, reproducible model versions, and long-term data stewardship are not yet equivalent to an archival institution.
- The approach can reproduce Wikipedia and model-training biases at greater speed.

**WVM response**

- AI may propose assertions but may not silently publish them as established facts.
- Preserve model name, version, prompt, input, output, extraction confidence, and reviewer decision.
- Mark every geometry as observed, sourced reconstruction, expert interpretation, or algorithmic interpolation.
- Model `claimed territory`, `effective control`, `administrative boundary`, and `cultural region` as different predicates.
- Allow fuzzy boundaries, probability surfaces, and uncertainty bands.
- Require human or trusted institutional review for high-impact political claims.
- Evaluate extraction and geometry models separately by region and period.

---

### 4.5 OpenHistoricalMap

**Relevant sources:** [project page](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap), [quality and coverage dashboard](https://planet-stats.openhistoricalmap.org/), [tagging model](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Tags), [mapping old sources](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Tracing_Old_Maps_and_Imagery)

**What should be reused**

- Open contribution and revision history.
- Historical map features with time ranges.
- Source and license tags.
- Public APIs, extracts, and mostly public-domain data.
- An OpenStreetMap-compatible editing culture.
- Explicit work on date uncertainty and historical naming.

**Documented limitations**

- Coverage is volunteer-driven, incomplete, and uneven.
- Quality tooling detects invalid geometries, chronology errors, duplicates, tagging mistakes, and double coverage.
- Flexible tagging results in inconsistent modeling.
- Old maps contain spatial errors, projection errors, uncertain dates, and questionable provenance.
- Historical SVGs and derivative maps may have weak sourcing or incompatible licenses.
- Backwards compatibility sometimes requires simplified or duplicated temporal fields.

**Gaps relative to WVM**

- It models geographic features better than events, arguments, causes, consequences, or narratives.
- Dense contributor regions and recent periods can dominate coverage.
- The absence of a mapped object does not mean the object did not exist.
- Volunteer edits are not equivalent to domain-expert review.
- A boundary polygon alone cannot communicate competing sovereignty claims or degrees of control.
- “Any tags you like” flexibility complicates unified global queries.
- Mixed per-feature licenses complicate redistribution.
- Map editing is too specialized for many historians and local knowledge holders.
- No universal mechanism ranks or summarizes relevant events at different zoom levels.

**WVM response**

- Use OpenHistoricalMap as a geographic source, not as the entire ontology.
- Import each feature as one or more sourced geometry assertions.
- Maintain a canonical predicate registry while preserving original tags.
- Keep explicit states for `unknown`, `unmapped`, `known absent`, and `not applicable`.
- Add expert review workflows and institutional dataset signatures.
- Apply license-aware export rules.
- Connect geographic objects to events, entities, claims, and narratives without rewriting the upstream record.

---

### 4.6 Histography

**Relevant sources:** [Histography](https://histography.io/), [Wikimedia research on knowledge gaps](https://research.wikimedia.org/report_9.html)

**What should be reused**

- A visually immediate representation of very long history.
- Progressive disclosure through zoom.
- Lightweight discovery and serendipity.

**Documented limitations**

- Every displayed event is sourced from Wikipedia.
- The site remains labeled as a beta.
- Wikimedia itself measures significant gender, geography, language, quality, and structured-data gaps.

**Gaps relative to WVM**

- A single upstream encyclopedia creates a source monoculture.
- Wikipedia notability is not equivalent to historical significance or completeness.
- Western, recent, literate, male, urban, and popular-culture subjects can be overrepresented.
- Dots flatten event hierarchy: a war, a birth, a publication, and a local incident appear as comparable units.
- No changing geographic world state.
- No event-to-entity, part-to-whole, or causal graph visible to users.
- No claim-level evidence, contradiction, or uncertainty model.
- Editorial stories can encode an opaque importance ranking.
- Freshness and update cadence are not transparent.

**WVM response**

- Require source diversity and report source concentration.
- Use a hierarchical event model rather than a flat dot list.
- Make ranking explainable and lens-dependent.
- Surface marginalized and local sources through explicit coverage programs.
- Display source, uncertainty, and disagreement without destroying the simple discovery experience.

---

### 4.7 GeaCron

**Relevant sources:** [project introduction](https://geacron.com/welcome/), [current database offer](https://geacron.com/offer/)

**What should be reused**

- A global temporal map beginning in early recorded history.
- Political and thematic timelines.
- Fast year-by-year geographic browsing.

**Documented limitations**

- The main historical atlas begins around 3000 BCE.
- Its structured historical databases and methodology are currently offered as assets for exclusive acquisition.
- The public experience focuses heavily on annual political geography.

**Gaps relative to WVM**

- No deep-time Earth, biological, or most prehistoric coverage.
- Annual snapshots conceal events and changes within a year.
- Crisp borders can imply modern sovereignty and precision where control was overlapping, seasonal, tributary, mobile, or disputed.
- Political entities and state boundaries overshadow everyday life, stateless societies, ecosystems, science, and local history.
- Public, claim-level provenance is limited compared with an open evidence commons.
- Proprietary or exclusive data reduces reproducibility, federation, and community stewardship.
- Premium or closed functionality restricts research reuse.
- One rendered map encourages users to assume one authoritative interpretation.
- No general event, evidence, or causal graph.
- An exclusive asset sale raises continuity and governance questions for downstream users.

**WVM response**

- Keep all core schemas, identifiers, and WVM-authored data open.
- Preserve source licenses without allowing a single private dataset to become the unreplaceable truth layer.
- Support sub-year precision when evidence allows it and broad ranges when it does not.
- Render multiple forms of territorial relationship.
- Display alternative maps side by side.
- Treat the political atlas as one lens among many.

---

### 4.8 EventKG

**Relevant sources:** [EventKG V3.2 downloads](https://eventkg.l3s.uni-hannover.de/data.html), [implementation and languages](https://eventkg.l3s.uni-hannover.de/code.html), [EventKG paper](https://research.uni-hannover.de/en/publications/eventkg-a-multilingual-event-centric-temporal-knowledge-graph/)

**What should be reused**

- Event-centered RDF representation.
- Event-to-entity and event-to-event links.
- Start time, end time, place, labels, descriptions, and provenance graphs.
- Integration of Wikidata, DBpedia, YAGO, Wikipedia event lists, and related structured sources.
- Open downloads and SPARQL access.

**Documented limitations**

- The underlying sources focus on named and encyclopedic events.
- Event and temporal information in upstream knowledge graphs is incomplete.
- Source values can conflict, requiring imperfect fusion.
- Current implementation support is limited to fifteen languages.
- The event definition emphasizes events of societal importance rather than all observable change.

**Gaps relative to WVM**

- It inherits upstream notability, language, geographic, and recency bias.
- It is a graph and research resource, not a complete consumer product.
- SPARQL and RDF create a high usability barrier for ordinary users.
- Provenance graphs do not by themselves provide an understandable dispute-resolution experience.
- It does not ingest all live unstructured news, sensors, archives, and scientific observations.
- It lacks a comprehensive model for causal arguments, counterevidence, and schools of interpretation.
- It does not model all physical-Earth state.
- Dataset generation from periodic upstream dumps can lag current changes.
- Different upstream licenses and schemas complicate unified reuse.
- Event significance and event hierarchy remain incomplete.

**WVM response**

- Use EventKG identifiers and relations where possible, but retain source-specific claims rather than prematurely fusing values.
- Provide simple REST/GraphQL and natural-language interfaces in addition to graph queries.
- Store multilingual labels independently of language-specific coverage.
- Add explicit event hierarchy, coverage metadata, and causal assertions.
- Integrate archival, live, scientific, and local sources beyond encyclopedic knowledge graphs.

---

### 4.9 HistoryBank / HistoryBankQA

**Relevant source:** [2026 ACL paper and dataset](https://aclanthology.org/2026.starsem-conference.33/)

**What should be reused**

- Large-scale multilingual temporal-event extraction.
- More than ten million event records across ten languages.
- Temporal question-answering benchmarks.
- Public code and data.

**Documented limitations**

- Approximately 8.2 million records are English, creating severe language imbalance.
- Only 11,687 events precede year 0.
- Event counts increase rapidly after 1960.
- Wikipedia infoboxes and “On This Day” pages emphasize Western, encyclopedic, and notable events.
- Marginalized regions, indigenous cultures, and non-mainstream narratives are underrepresented.
- English records are strongly biased toward public figures and popular culture.
- Some infobox-derived records are weakly event-like or generic.
- Synthetic generation can introduce unnatural wording, limited diversity, and subtle bias.
- The benchmark lacks human evaluation.
- Many questions still test factual recall rather than causality, counterfactuals, or narrative coherence.

**Gaps relative to WVM**

- High row count is not equivalent to balanced or complete history.
- A temporal database is not a world-state graph.
- Cross-language records may duplicate the same underlying event.
- Infobox fields do not provide uniform source passages or claim-level provenance.
- No comprehensive geographic geometry, event hierarchy, affected populations, or changing-state model.
- No durable representation of disagreement and retraction.
- No causal-argument graph.
- Automatically generated descriptions can appear authoritative even when their source fields are ambiguous.

**WVM response**

- Treat HistoryBank records as event candidates, not canonical events.
- Deduplicate across languages while preserving each language’s source tradition.
- Require source-passage recovery before promoting high-impact claims.
- Measure coverage by population, geography, era, source language, and domain—not row count.
- Publish extraction and alignment confidence.
- Add human evaluation sets for underrepresented regions and premodern periods.

---

### 4.10 GDELT

**Relevant sources:** [GDELT overview](https://www.gdeltproject.org/about.html), [Event 2.0 codebook](https://data.gdeltproject.org/documentation/GDELT-Event_Codebook-V2.0.pdf), [peer-reviewed geolocation evaluation](https://journals.sagepub.com/doi/10.1177/2053168014539924)

**What should be reused**

- Broad, multilingual, near-real-time news monitoring.
- Event, actor, location, theme, source, mention, and tone data.
- An archive beginning in 1979.
- Fifteen-minute updates in the richer modern stream.
- Open access suitable for large-scale analysis.

**Documented limitations**

- It models media reporting rather than direct reality.
- Historical and modern schemas differ; the richer 2.0 stream begins in 2015.
- The monitored source universe changes over time, making raw longitudinal counts difficult to compare.
- Machine-coded events can be duplicated, misclassified, or assigned to the wrong location.
- An independent study found capital and urban geolocation bias and undercounting of remote conflict events in the version it evaluated.
- Media attention and source availability vary greatly by language, country, infrastructure, and press freedom.
- Event-type severity scores do not necessarily encode the magnitude of a particular incident.

**Gaps relative to WVM**

- Begins far too recently for general history.
- Repetition by many dependent outlets can look like independent confirmation.
- Propaganda, syndicated stories, copied press releases, and corrections require explicit lineage.
- Source URLs can disappear.
- Tone and emotion describe language in coverage, not the objective emotional state of the world.
- The dyadic actor-action-actor ontology oversimplifies complex processes.
- Newsworthiness systematically excludes ordinary, secret, slow, remote, and marginalized events.
- The firehose produces noise and overwhelms map interfaces.
- It lacks a canonical, durable reconciliation layer that preserves competing reports.
- Media silence cannot be interpreted as event absence.

**WVM response**

- Treat GDELT as a reporting sensor, never as ground truth.
- Cluster mentions into report families and estimate source independence.
- Separate `ReportedEventCandidate` from reviewed `Event`.
- Archive permissible source snapshots and preserve correction/retraction relationships.
- Normalize schema changes without hiding them.
- Calibrate modern feed quality by region, language, event type, and time.
- Display “reported by” before “happened” until evidence thresholds are met.

---

### 4.11 Seshat and Cliopatria

**Relevant sources:** [Seshat database](https://seshat-db.com/), [sampling method](https://seshatdatabank.info/methods/world-sample-30), [Cliopatria map layer](https://seshat-db.com/core/cliopatria/)

**What should be reused**

- Expert-coded, source-backed variables.
- Explicit states for present, absent, unknown, inferred, ranged, and disputed values.
- Long-run comparative social-science questions.
- Structured polity succession and temporal bounds.
- A global historical political-geography layer.

**Documented limitations**

- Seshat began with a stratified sample of natural geographic areas rather than exhaustive world coverage.
- Many questions are coded at coarse intervals, often a century.
- Evidence may be missing, ambiguous, inferred, or disputed.
- The primary unit is often a polity or society.
- Cliopatria presents one territorial interpretation even when names, borders, durations, and control are uncertain.

**Gaps relative to WVM**

- Sampled variables cannot become an event-by-event history.
- Polity-level aggregation hides local variation and everyday experience.
- Expert coding is high quality but expensive and slow to scale.
- A fixed codebook can omit phenomena it was not designed to test.
- Live events and physical-Earth observations are outside the main mission.
- One selected geometry can conceal competing reconstructions.
- Academic expertise is unevenly available across regions and periods.

**WVM response**

- Import Seshat values as sourced assertions with their original codebook and sampling context.
- Never interpolate sampled data into unsampled certainty.
- Permit local sub-polity records and competing geometries.
- Preserve expert disagreement.
- Combine expert-coded variables with event, place, archive, and observation layers.

---

### 4.12 World Historical Gazetteer

**Relevant sources:** [WHG overview](https://whgazetteer.org/about/), [documentation](https://docs.whgazetteer.org/)

**What should be reused**

- Historical place identities across names, languages, time, and sources.
- Reconciliation and linked-place services.
- Temporal geometries and source traceability.
- Open contribution of specialist datasets.
- APIs and interoperable linked-place formats.

**Documented limitations**

- The core mission is historical place data, not comprehensive event history.
- The original seed contained many undated place records.
- The system has focused significantly, though not exclusively, on centuries since 1500.
- Automatic reconciliation of historical names cannot be perfect.
- Coverage depends on contributed specialist datasets.

**Gaps relative to WVM**

- Places alone do not model people, events, causes, consequences, observations, or narratives.
- Place identity can remain disputed or change across cultures.
- Contributed coverage is uneven.
- A point coordinate cannot represent the full spatial footprint or uncertainty of every historical place.
- API authentication and specialist data formats create adoption friction.
- Gazetteer matches can propagate an incorrect entity link throughout downstream systems.
- There is no universal world-state snapshot.

**WVM response**

- Use WHG identifiers and reconciliation as a preferred historical-place layer.
- Preserve multiple candidate matches and confidence until reviewed.
- Allow point, polygon, path, raster, fuzzy, and unknown geometries.
- Connect places to events and state assertions without forcing WHG to become an event database.
- Run entity-resolution audits and support reversals without changing stable WVM identifiers.

---

### 4.13 Google Earth Engine

**Relevant sources:** [Earth Engine overview](https://earthengine.google.com/), [scale documentation](https://developers.google.com/earth-engine/guides/scale)

**What should be reused**

- Planetary-scale raster and vector processing.
- Decades of satellite imagery and scientific datasets.
- Repeatable change detection.
- A mature API and enormous geospatial catalog.

**Documented limitations**

- The public archive primarily covers the satellite era.
- Datasets differ in resolution, cadence, coverage, uncertainty, and update policy.
- Clouds, sensor gaps, and orbital cadence interrupt time series.
- Analysis results can change with scale, projection, resampling, masking, and algorithm choice.
- Usage quotas and platform constraints apply.

**Gaps relative to WVM**

- Pixels and derived measurements do not explain the semantic or social meaning of a change.
- A visible change does not establish its cause.
- Historical events before remote sensing require different evidence.
- Proprietary platform dependence creates vendor and continuity risk.
- Third-party datasets have varying licenses.
- Some regions, phenomena, and small-scale events are not observable at available resolutions.
- Derived products can appear objective while embedding model assumptions.
- The catalog is not a human-history event or claim graph.

**WVM response**

- Treat every satellite or derived result as an observation with sensor, processing chain, resolution, mask, model, and uncertainty.
- Never convert correlation or visual change into a causal claim automatically.
- Store references to source assets and reproducible processing recipes.
- Support alternative processing outputs.
- Use open standards and portable storage for critical WVM-derived products.
- Connect physical observations to human event candidates only through separately supported assertions.

---

### 4.14 European Time Machine

**Relevant source:** [European Commission project record](https://cordis.europa.eu/project/id/820323)

**What should be reused**

- Large-scale archive digitization.
- Cross-institution cultural-heritage collaboration.
- Research into extraction, linking, and historical reconstruction.
- Recognition that the “Big Data of the Past” requires shared infrastructure.

**Documented limitations**

- The funded 2019–2020 project was a coordination and roadmap action for a larger initiative.
- It centered European archives, history, geography, and cultural heritage.
- The CORDIS funding action is marked closed.

**Gaps relative to WVM**

- Europe-first scope cannot represent global history equitably.
- Surviving institutional archives already reflect imperial, state, elite, and literacy bias.
- Digitization does not automatically create accurate event or entity data.
- OCR, handwriting recognition, translation, entity linking, and date extraction all introduce errors.
- Institution-specific schemas and rights fragment interoperability.
- Copyright, privacy, and collection restrictions limit open reuse.
- Grant-funded coordination does not guarantee long-term infrastructure.
- Cultural-heritage documents do not cover physical Earth, unrecorded societies, or live events.
- No single public world model emerged from the initial project.

**WVM response**

- Federate with archives worldwide rather than centralizing only European collections.
- Record collection history, archival silences, and colonial provenance.
- Keep raw document, transcription, translation, extraction, and interpretation as separate layers.
- Build sustainable governance beyond one grant cycle.
- Support rights-aware access and restricted evidence without fabricating public substitutes.

---

## 5. Shared failure matrix

| Shared weakness | Seen most clearly in | WVM requirement |
|---|---|---|
| “Everything” claim cannot be proven | All projects | Promise evidence coverage, not omniscience |
| Geographic and cultural bias | Wikipedia-derived systems, GDELT, volunteer maps | Coverage ledger and representation audits |
| Recentism | HistoryBank, GDELT, satellite systems, volunteer maps | Era-specific pipelines and visible temporal coverage |
| Elite, state, war, and notable-person bias | TimeMap, GeaCron, Histography, many archives | Multiple thematic lenses and local/everyday-history programs |
| Single source monoculture | Histography, Wikipedia-derived datasets | Independent multi-source evidence graph |
| Flat events | Histography, HistoryBank, news feeds | Hierarchical events and historical processes |
| Map-centric but event-poor | GeaCron, OpenHistoricalMap, TimeMap | Connect state, event, entity, and claim models |
| Event-rich but geography-poor | HistoryBank, some knowledge graphs | Historical place reconciliation and geometry assertions |
| Crisp borders hide uncertainty | Historical atlases, AI-generated maps | Competing geometries, control types, fuzzy boundaries |
| Source disagreement is silently fused | Aggregated knowledge graphs and maps | Preserve conflicting claims and fusion history |
| AI output appears authoritative | Historica, synthetic extraction pipelines | AI proposals, provenance, calibration, and review gates |
| Media reporting mistaken for reality | GDELT and live dashboards | Report/observation/event separation |
| Repeated reports mistaken for confirmation | News event databases | Source-lineage and independence graph |
| Correlation mistaken for causation | Timelines, news analytics, satellite change | Sourced causal assertions with mechanisms and counterevidence |
| Missing data mistaken for absence | Maps, archives, event feeds | Five-state absence semantics and coverage metadata |
| One interpretation presented as truth | Atlases and selected reconstructions | Perspective-aware parallel assertions |
| Unclear importance ranking | Consumer timelines and map clustering | Explainable, lens-dependent ranking |
| Inconsistent ontology | Crowdsourced tags and integrated KGs | Canonical predicate registry plus lossless source mappings |
| Difficult specialist interfaces | RDF/SPARQL and GIS systems | Progressive disclosure and multiple APIs/views |
| Data cannot be freely reused | Proprietary atlases and mixed-license sources | Per-assertion licensing and export policy engine |
| Project or grant ends | ChronoZoom, Time Machine | Sustainable governance, open formats, portable archives |
| Source links decay | News and web-derived systems | Archival snapshots, hashes, and link-health monitoring |
| No reproducible historical database state | Many consumer products | Append-only revisions and `as_of` queries |
| One time scale used everywhere | Timelines and annual atlases | Multiple precision-aware temporal regimes |
| One geometry used everywhere | Political maps and point gazetteers | Geometry type and uncertainty appropriate to evidence |
| Raw volume overwhelms users | GDELT and broad world models | Multi-resolution aggregation and zoom-dependent disclosure |

---

## 6. WVM design principles

### 6.1 Evidence before authority

WVM publishes assertions with evidence. It does not manufacture a single unqualified truth record merely because the interface needs one label.

### 6.2 Preserve disagreement

Conflicting dates, names, boundaries, casualty estimates, actors, and explanations coexist. A default view may summarize the best-supported position, but alternatives remain inspectable.

### 6.3 Never add precision

If a source says “late 12th century,” the database may not silently turn it into `1190-01-01`. Every transformation must preserve or widen uncertainty, never invent precision.

### 6.4 Unknown is data

The model distinguishes:

- `known_present`
- `known_absent`
- `unknown`
- `not_observed`
- `not_applicable`

`known_absent` requires explicit negative evidence from a source whose coverage contract makes the negative meaningful. An empty query result is never automatically interpreted as historical absence.

These are claim-value semantics. Coverage status is a separate dimension—such as `documented`, `partially_documented`, `not_indexed`, or `no_evidence_found`—defined in Appendix C.

### 6.5 Events are hierarchical

World War II, a military campaign, a battle, an attack, and an individual action can all be events connected through canonical inverse pairs such as `part_of`/`has_part` and `phase_of`/`has_phase`.

### 6.6 Causality is an argument

“A caused B” is represented as a sourced causal assertion made by an author, institution, community, or model. It can have supporting evidence, counterevidence, scope, mechanism, and confidence.

### 6.7 AI proposes; accountable processes publish

AI is useful for extraction, translation, entity matching, clustering, and summarization. It does not get independent authority.

### 6.8 Federation over replacement

WVM should connect to Wikidata, EventKG, WHG, OpenHistoricalMap, Seshat, GDELT, archives, and scientific catalogs. It should not copy their data and erase their identifiers, provenance, and governance.

### 6.9 Simple surface, inspectable depth

A curious user should be able to explore immediately. A researcher should be able to inspect every transformation and reproduce a result.

### 6.10 Coverage is a product feature

WVM must show where it is weak. A blank region or century without a coverage explanation is a product failure.

---

## 7. Core domain model

### 7.1 Primary objects

| Object | Purpose |
|---|---|
| `Entity` | A versioned identity hypothesis for a person, organization, polity, species, object, place, or concept |
| `EntityNameAssertion` | A sourced name, language, script, period, and context for an entity |
| `Event` | A versioned grouping hypothesis for claims that may describe one real-world occurrence |
| `Process` | A gradual or continuous change that should not be forced into a point event |
| `Claim` | An assertion backed directly by evidence fragments or by a complete derivation chain that terminates in such evidence |
| `Observation` | A direct measurement or firsthand observation produced by a person, instrument, or dataset |
| `TestimonyOrReport` | An attributed account that reports, alleges, remembers, or interprets an occurrence without becoming the occurrence itself |
| `Mention` | One addressable appearance of a report or claim in a source artifact |
| `ReportedEventCandidate` | A provisional cluster of reports that has not been promoted to an `Event` hypothesis |
| `Lead` | An unsourced research pointer excluded from factual search, world-state projections, and corroboration |
| `EvidenceItem` | A passage, page, image, map, dataset row, artifact, sensor record, or testimony |
| `Source` | A work, dataset, archive, publication, interview, map, sensor, or collection |
| `ArtifactRevision` | A content-hashed edition, capture, file, or version of a source artifact |
| `SourceFragment` | An exact page, paragraph, timestamp, table cell, image region, map sheet, dataset row, or byte range used as evidence |
| `EvidenceLink` | A typed connection from a claim to a source fragment: `supports`, `refutes`, or `contextualizes` |
| `SourceRelation` | A lineage edge such as `copies`, `translates`, `syndicates`, `summarizes`, `derives_from`, or `independent_of` |
| `SourceFamily` | A versioned cluster of dependent, copied, syndicated, translated, or derivatively related sources |
| `SourceAgent` | The person, institution, community, or system responsible for a source |
| `Place` | A versioned hypothesis about place continuity across names, geometries, communities, and periods |
| `GeometryAssertion` | A sourced or inferred point, path, polygon, raster, or fuzzy geometry |
| `StateAssertion` | A claim that a property or relationship was valid for a period |
| `CausalAssertion` | A sourced argument about contribution, trigger, enablement, inhibition, or necessity |
| `Interpretation` | A coherent scholarly, community, or source-specific account |
| `CoverageAssertion` | A statement about what a source or dataset was expected and able to observe |
| `Revision` | An append-only change to a WVM object |
| `IngestionRun` | The versioned pipeline execution that created candidate objects |
| `ReviewDecision` | A human or institutional moderation decision with reasons |
| `Scenario` | A simulation, counterfactual, forecast, or alternate history kept outside the evidence baseline |
| `ProjectionPolicy` | A versioned rule set explaining how claims become a default map, timeline, summary, ranking, or world-state view |

These objects form a small common envelope—identity, time, place, provenance, uncertainty, rights, and versioning. Domain packages may add specialist vocabularies and validation for geology, climate, biodiversity, archaeology, economics, oral history, conflict, public health, and other fields. WVM must not force a satellite measurement, an oral testimony, and a political institution into one oversimplified ontology.

“Stable ID” means a permanent identifier for a hypothesis, not an assertion that the identity is unquestionably real or continuous. Entity type, event segmentation, place continuity, equivalence, succession, merge, and split decisions are versioned assertions with evidence and review history.

`unsourced_lead` means a newly proposed research pointer; `unsourced_legacy` means an inherited record whose supporting evidence has not yet been recovered. Both are `Lead` states, never `Claim` states. They may appear in a separate research queue but cannot enter baseline world-state projections, factual answers, evidence rankings, or corroboration counts.

### 7.2 Event relationships

The canonical event-to-event predicates should include:

- `part_of` / `has_part`
- `phase_of` / `has_phase`
- `instance_of_series` / `has_instance`
- `precedes` / `follows`
- `overlaps`
- `commemorates`
- `same_as_candidate`
- `distinct_from`

Entity-to-event roles such as `participated_in` and `affected_by`, source/report relations such as `reported_by` and `observed_by`, and identity-status assertions such as `alleged_to_be` belong to separate predicate families. Each relation remains a claim rather than an unquestioned graph edge.

The predicate registry must publish domain, range, inverse, symmetry, transitivity, cardinality, and cycle constraints. Containment may form a directed acyclic graph with multiple parents; sequence, association, and causal graphs follow separate constraints.

### 7.3 Temporal representation

Every temporal assertion should support:

- Time role: occurrence, validity, observation, source creation, publication, ingestion, verification, modeling, or transaction.
- Earliest possible start.
- Latest possible start.
- Earliest possible end.
- Latest possible end.
- Open or closed bounds.
- Stated precision.
- Calendar system.
- Original textual expression.
- Timezone where meaningful.
- Recurrence rule or series membership where applicable.
- Relative chronology such as `before`, `after`, or `during`.
- A probability distribution only when a source or declared method justifies one.
- Confidence and method.
- Source.

Internally, WVM should use astronomical year numbering for computation, where year `0` represents `1 BCE`, while rendering conventional BCE/CE labels without a historical year zero. Calendar conversion must preserve the original expression, calendar, conversion method, and uncertainty. Long deep-time values should use numeric ranges rather than timestamp types that overflow outside the modern era. Relative expressions such as “years before present” must record their reference epoch—for example, `BP` conventionally uses 1950—rather than assuming the query date.

Examples:

| Source expression | Stored interpretation |
|---|---|
| `1945-05-08 23:01 CET` | Exact timestamp with timezone |
| `May 1945` | Month precision |
| `late 12th century` | Interval with qualitative precision |
| `c. 1200 BCE` | Approximate interval |
| `before the flood season` | Source text plus contextual interpretation |
| `4.54 ± 0.05 billion years ago` | Scientific estimate and uncertainty |

### 7.4 Spatial representation

Every geometry must state what it represents:

- Observed location.
- Reported location.
- Administrative boundary.
- Claimed territory.
- Effective control.
- Cultural or linguistic extent.
- Trade or migration corridor.
- Estimated uncertainty region.
- Algorithmic interpolation.
- Modern reference point for a historical place.

Supported geometry forms:

- Point.
- Bounding box.
- Path.
- Polygon or multipolygon.
- Raster.
- Probability surface.
- Fuzzy boundary band.
- Unknown geometry with textual place reference.

Every spatial assertion must also record, where applicable:

- Coordinate reference system and reference frame.
- Coordinate epoch and plate-reconstruction model for moving/deep-time frames.
- Horizontal and vertical datum.
- Source map scale or sensor resolution.
- Georeferencing transform, control points, and residual error.
- Digitization or interpolation method and software version.
- Validity interval and motion/trajectory model.
- Topology rules and validation result.
- Accuracy radius, confidence surface, or certain-core/possible-extent distinction.
- Complete lineage to the source geometry or textual description.

### 7.5 Claim record

A minimal claim should include:

```yaml
claim_id: wvm:claim:...
subject: wvm:event:...
predicate: wvm:occurred_at
claimant: wvm:source-agent:...
epistemic_status: source_reported
value:
  earliest: 1945-05-08T22:00:00Z
  latest: 1945-05-08T23:59:59Z
  precision: hour
qualifiers:
  calendar: gregorian
  time_role: occurrence
evidence_links:
  - evidence_link_id: wvm:evidence-link:...
    role: supports
    source_id: wvm:source:...
    artifact_revision_id: wvm:artifact-revision:...
    fragment_id: wvm:source-fragment:...
    locator: "page 4, paragraph 2"
    evidence_excerpt_hash: sha256:...
derived_from_claims: []
provenance:
  extraction_method: human
  ingestion_run: wvm:run:...
  created_at: 2026-07-20T00:00:00Z
assessment:
  status: supported
  extraction_confidence: 1.0
  entity_resolution_confidence: 0.98
  temporal_confidence: 0.95
review:
  decision_id: wvm:review-decision:...
  state: accepted
supersession:
  supersedes: null
  superseded_by: null
rights:
  evidence_access: citation_only
  claim_export: allowed
```

A claim may have multiple supporting, refuting, and contextual evidence links. A derived claim must list every input claim plus the deterministic rule, statistical model, or interpretive method that produced it.

### 7.6 No opaque universal confidence score

Confidence must be decomposed into interpretable dimensions:

- Evidence quality.
- Source independence.
- Extraction confidence.
- Entity-resolution confidence.
- Temporal certainty.
- Spatial certainty.
- Scholarly or expert consensus.
- Corroboration.
- Contradiction severity.
- Data recency.

The UI may summarize these into labels such as:

- Well supported.
- Supported with uncertainty.
- Contested.
- Weakly supported.
- Unverified report.
- Retracted or superseded.

The underlying dimensions must remain visible.

### 7.7 World state is a projection

WVM should not duplicate a complete “world snapshot” for every moment or treat one snapshot as ground truth. It stores:

- Events that describe changes.
- Entity-property and relationship claims valid over intervals.
- Geometry assertions valid over intervals.
- Observations and referenced raster/array assets.
- Versioned projection policies.

A `world_state(valid_at, known_at, projection_policy)` query assembles and caches a view from those records. When evidence supports incompatible states, the result contains alternatives rather than silently choosing one.

Every `ProjectionPolicy` must define:

- Eligible claim and review states.
- Evidence, independence, and recency thresholds.
- Treatment of conflicts, minority claims, retractions, and missing values.
- Deterministic precedence, tie, and abstention behavior.
- Rights, privacy, safety, and community-access filtering.
- Aggregation, ranking, and uncertainty propagation.
- Dataset, ontology, and policy versions.
- An explanation payload listing included and excluded claims with reasons.

No default is described merely as “best supported” without this executable contract.

### 7.8 Source independence

Citation volume is not corroboration. WVM must cluster wire copies, mirrors, translations, scraped encyclopedia derivatives, repeated press releases, and its own generated summaries into source families. Interfaces show both raw citation count and estimated independent-source count, with the lineage assumptions open to inspection and correction.

---

## 8. Reference architecture

```mermaid
flowchart LR
    A[Archives and publications] --> R[Immutable source registry]
    B[Knowledge graphs] --> R
    C[Historical maps and gazetteers] --> R
    D[News and live event feeds] --> R
    E[Scientific and sensor data] --> R
    F[Community and expert contributions] --> R

    R --> P[Versioned extraction and normalization]
    P --> Q[Candidate claims, entities, events, and geometries]
    Q --> L[Entity resolution and report lineage]
    L --> X[Conflict detection and evidence assessment]
    X --> H[Human and institutional review]
    H --> G[Append-only evidence graph]

    G --> S1[Temporal and relational query store]
    G --> S2[PostGIS spatial projection]
    G --> S3[Search and vector index]
    G --> S4[Analytics and coverage warehouse]
    G --> S5[Versioned public snapshots]

    S1 --> U[Map, timeline, graph, narrative, and API]
    S2 --> U
    S3 --> U
    S4 --> U
    S5 --> U
```

### 8.1 Storage strategy

Do not force the whole system into one database technology.

Recommended reference components:

- **Immutable object storage:** source files, permitted snapshots, maps, images, extraction artifacts.
- **PostgreSQL:** identifiers, revisions, review workflow, source registry, claims, licenses.
- **PostGIS:** geometries and spatiotemporal queries.
- **Graph projection:** event/entity/claim traversal; generated from the authoritative claim store.
- **Search index:** multilingual full-text, faceting, autocomplete, and discovery.
- **Vector index:** semantic discovery only; never the authority for factual answers.
- **Analytics warehouse/lakehouse:** coverage, bias, quality, and ingestion metrics.
- **Tile infrastructure:** precomputed historical vector/raster tiles by time, layer, and interpretation.

### 8.2 Stable identifiers

- IDs are never recycled.
- Merges create redirects and preserve history.
- Splits create new objects and retain the former cluster as a superseded grouping.
- Upstream identifiers are stored as mappings, not replaced.
- A correction must not silently rewrite previously exported history.

### 8.3 Bitemporal and versioned queries

Every API should support:

- `valid_at` — what was claimed to be true in world time.
- `known_at` — what WVM knew at a database time.
- `view_version` — an immutable snapshot or release.
- `interpretation` — optional selected perspective or reconstruction.
- `evidence_threshold` — minimum publication/review state.

APIs must also filter or order by each time role where relevant: `occurred_at`, `observed_at`, `source_created_at`, `published_at`, `ingested_at`, `verified_at`, `modeled_at`, and `transaction_at`. Range, recurrence, relative-time, and open-interval semantics must survive query and export.

---

## 9. Ingestion and publication pipeline

### 9.1 Source registration

Before ingestion, record:

- Publisher or responsible agent.
- Source type.
- Language and script.
- Geographic and temporal coverage.
- Expected omissions.
- Editorial method.
- Known dependence on other sources.
- Author, creator, translator, publisher, archive, and chain of custody where known.
- License and access restrictions.
- Version and update cadence.
- Retraction or correction mechanism.
- Preservation location.

### 9.2 Pipeline stages

1. Register and fingerprint the source.
2. Preserve the raw input or a legal reference to it.
3. Extract candidate text, tables, geometries, observations, testimonies, reports, and mentions.
4. Retain original language and create separately attributed translations.
5. Generate candidate entities and `ReportedEventCandidate` clusters.
6. Resolve entities without deleting ambiguity.
7. Detect duplicates and nested events.
8. Recover evidence passages and source locators.
9. Compare against existing claims.
10. Identify contradictions and source dependence.
11. Calculate decomposed quality signals.
12. Route items through risk-based review.
13. Publish accepted claims; keep unresolved reports and leads in explicitly separate candidate views.
14. Generate search, graph, map, and analytics projections.
15. Monitor later corrections, retractions, and source disappearance.

### 9.3 AI policy

AI may:

- OCR and transcribe.
- Translate with attribution.
- Extract candidate claims.
- Suggest entity matches.
- Cluster reports.
- Propose event hierarchy.
- Identify likely contradictions.
- Generate summaries strictly from selected claims.

AI may not:

- Create an evidence-free historical fact.
- Publish a factual field without an exact supporting source fragment or a complete labeled derivation chain that terminates in evidence fragments.
- Promote an `unsourced_lead` or `unsourced_legacy` record from the separate `Lead` queue into the claim or world-state layer.
- Hide its model and pipeline version.
- Upgrade its own confidence without review.
- Resolve a disputed political boundary into one map silently.
- Generate a causal statement merely from sequence or correlation.
- Treat a generated citation as verified.
- Treat a WVM-generated summary, translation, or reconstruction as an independent source.
- Publish sensitive personal or cultural data without policy checks.

Source documents are untrusted input. Their text must be isolated from extraction instructions so embedded prompt injection cannot change system behavior. Model or prompt upgrades create versioned reprocessing runs, benchmarked before promotion and reversible after release.

### 9.4 Risk-based review

| Risk level | Examples | Publication rule |
|---|---|---|
| Low | machine-readable weather observation, established identifier mapping | automated with monitoring |
| Medium | ordinary historical date extracted from a cited secondary source | automated candidate; sampled review |
| High | casualty estimate, political control, allegation, identity match | multi-source or expert review |
| Critical | active conflict claims, living-person allegations, sacred or sensitive sites | specialist review and possible restriction |

### 9.5 Promotion rules

- A `Mention` may be linked to a `TestimonyOrReport` when its exact fragment is preserved.
- Similar reports may form a `ReportedEventCandidate`, but report volume alone cannot create an `Event`.
- A candidate becomes or attaches to an `Event` hypothesis only through a versioned resolution decision based on source lineage, time, place, participants, event type, and granularity.
- A firsthand account remains testimony unless its observation conditions and provenance justify a separate `Observation`.
- A sensor record remains an `Observation`; a human interpretation of that signal is a new `Claim`.
- `Lead` records require recovered evidence before promotion and never count toward factual coverage.

---

## 10. Disagreement and interpretation model

### 10.1 Never silently overwrite conflict

If sources report different casualty counts, start dates, locations, or responsible actors:

- Preserve each claim.
- Show the source behind each claim.
- Identify whether sources are independent.
- Record later corrections.
- Allow an assessed range or summary only as a new, sourced assertion.

### 10.2 Interpretations

An interpretation groups claims and arguments without changing the underlying evidence.

Examples:

- A particular historian’s reconstruction.
- An indigenous community’s place and event account.
- A government’s territorial claim.
- An archaeological chronology.
- A scientific plate-reconstruction model.

The interface should support:

- Side-by-side comparison.
- Difference highlighting.
- Evidence overlap.
- Unique sources.
- Known objections.
- Date and author of the interpretation.

### 10.3 Avoid false balance

Preserving disagreement does not mean presenting every claim as equally credible.

WVM should show:

- Evidence quantity and independence.
- Relevant expertise.
- Method transparency.
- Retractions or fabrication findings.
- Consensus where one exists.
- Minority interpretations without disguising their status.

The statuses `disputed`, `uncertain`, `unknown`, `insufficient_evidence`, `false`, `debunked`, `retracted`, and `superseded` are not interchangeable.

---

## 11. Causality model

### 11.1 Causal relationship types

- `triggered`
- `contributed_to`
- `enabled`
- `constrained`
- `inhibited`
- `necessary_condition_for`
- `claimed_as_cause_of`
- `correlated_with`
- `mechanism_proposed_between`

### 11.2 Required causal fields

Every causal assertion should include:

- Source and responsible author.
- Cause event/process.
- Effect event/process.
- Claimed mechanism.
- Geographic and temporal scope.
- Population or system to which it applies.
- Supporting evidence.
- Counterevidence or objections.
- Method: narrative interpretation, statistical inference, experiment, model, testimony, or other.
- Confidence dimensions.
- Review status.

### 11.3 UI language

Prefer:

- “Historian A argues that…”
- “Dataset B finds an association between…”
- “This source describes X as a contributing factor…”

Avoid:

- “X caused Y” without qualification.

---

## 12. Coverage, bias, and missingness

### 12.1 Coverage ledger

WVM should maintain a coverage cube across:

- Geography.
- Time.
- Domain.
- Source language.
- Source type.
- Social group.
- Event scale.
- Evidence quality.
- Review status.

### 12.2 Coverage UI

Users must be able to see:

- Regions and periods with few sources.
- Domains dominated by one upstream dataset.
- Areas where only colonial or state archives survive.
- Languages present in sources versus only machine translation.
- Percentage of claims with primary, secondary, or tertiary evidence.
- Density without confusing density for completeness.
- Known archival destruction or non-recording.

### 12.3 Representation programs

WVM should fund or partner on:

- Local-language digitization.
- Oral-history preservation.
- Indigenous data governance.
- Community archives.
- Histories of women and marginalized groups.
- Rural and everyday-life history.
- Stateless and mobile societies.
- Regions poorly represented in Wikipedia and Western archives.

Coverage goals should be negotiated with relevant communities, not imposed solely through global row-count targets.

---

## 13. User experience

### 13.1 Primary views

1. **World state:** What existed at a selected time?
2. **Change view:** What changed between two times?
3. **Event view:** What happened, at selectable levels of detail?
4. **Evidence view:** Why does WVM show this?
5. **Dispute view:** Which claims or reconstructions disagree?
6. **Narrative view:** A sourced guided path through events.
7. **Graph view:** Connections among entities, events, places, and claims.
8. **Coverage view:** What is missing or weakly documented?
9. **Dataset view:** Inspect and export source-specific records.

### 13.2 Zoom-dependent disclosure

At global and century scale:

- Show processes, eras, major state changes, climate patterns, and event clusters.

At regional and yearly scale:

- Show wars, migrations, political changes, infrastructure, epidemics, disasters, and social trends.

At local and daily scale:

- Show individual events, buildings, people, observations, and source documents.

The user can always drill into a parent event’s sub-events. The system must never discard the underlying detail merely because it is hidden at the current zoom.

### 13.3 Event card

Every event card should answer:

- What is this?
- When and where may it have occurred?
- What is known?
- What is uncertain?
- What is disputed?
- Which sources support each statement?
- What larger event or process contains it?
- Which entities participated or were affected?
- What explanations have been proposed?
- How complete is coverage for this place and period?
- When was this record last reviewed?

### 13.4 Ranking and significance

There is no universal importance score.

Ranking should be an explainable function of:

- User’s selected lens.
- Geographic and temporal proximity.
- Event scale and estimated impact.
- Source and scholarly attention.
- Novelty relative to nearby results.
- Review and evidence status.
- Diversity constraints that prevent one domain from taking over.

The UI should expose “Why am I seeing this?”

### 13.5 Accessibility

- Meet WCAG 2.2 AA across exploration, evidence inspection, contribution, correction, and comparison.
- Complete keyboard operation, visible focus, and screen-reader support.
- Text/table alternatives to maps and graphs.
- Color-independent uncertainty and dispute markers.
- Plain-language summaries linked to technical detail.
- Mobile performance with progressive loading.
- Multilingual search across historical and modern names.
- Right-to-left layouts, non-Latin scripts, localized numbers and calendars, and preserved original names.
- Reduced-motion support and no motion-dependent meaning.
- Low-bandwidth mode.

Shareable URLs must preserve the selected release, projection policy, time, map extent, filters, domains, and interpretation. Personalization may change discovery suggestions but never the underlying evidence or claim status in a pinned view.

---

## 14. API and interoperability

### 14.1 Core API operations

- Query state at time and place.
- Diff two world-state snapshots.
- Search events by time, place, entity, topic, source, and confidence.
- Retrieve all claims and evidence for an assertion.
- Retrieve competing interpretations.
- Traverse parent and child events.
- Query causal assertions separately from chronological relationships.
- Request results as known at a previous database date.
- Export only records compatible with a requested license.
- Retrieve coverage and bias metadata with every query.

### 14.2 Standards and mappings

Prefer interoperability with:

- Wikidata and Wikibase identifiers.
- RDF/JSON-LD.
- PROV-O-style provenance.
- GeoJSON and vector tiles.
- Linked Places Format.
- EDTF-style uncertain dates.
- IIIF for archival images where appropriate.
- Schema mappings for EventKG and common event ontologies.
- OpenAPI and GraphQL schemas.

The internal model can be richer than any one standard, but mappings must be published and versioned.

Every API response should state:

- Release and schema version.
- Projection policy when a synthesis or world state is returned.
- Whether alternatives were omitted for brevity.
- Source-family and claim counts.
- Coverage limitations relevant to the query.
- Which values are inferred or machine-generated.
- Whether the result is partial, truncated, approximate, stale, or timed out.
- A stable citation URL.

Bulk exports must retain claims and provenance rather than only flattened preferred values. Graph traversal and bulk requests must use transparent pagination, quotas, and bounded expansion.

---

## 15. Governance

### 15.1 Editorial structure

- Public methodology and ontology.
- Domain and regional advisory councils.
- Named institutional data partners.
- Transparent contributor and reviewer histories.
- Conflict-of-interest declarations.
- Separation of ingestion, approval, policy adjudication, and security-administration roles for high-risk changes.
- Multi-party approval for mass edits, ontology changes, source bans, and politically sensitive bulk imports.
- Published correction and appeal process.
- Versioned policy decisions.
- Signed reproducible public releases and independently restorable snapshots.
- A rule that funding and partnership status cannot secretly change evidence ranking or editorial outcomes.
- Independent annual audits.

### 15.2 Community contribution

Contributors should be able to:

- Submit a source.
- Propose an entity or event.
- Add or challenge a claim.
- Add a translation or historical name.
- Propose an event hierarchy.
- Flag sensitive information.
- Request correction or right of reply.

Contribution volume must not override evidence quality or community rights.

### 15.3 Indigenous and community data sovereignty

Some knowledge must not be globally geolocated or openly exported.

WVM needs:

- Community-defined access rules.
- Generalized locations for sensitive sites.
- Traditional knowledge labels.
- Provenance and custodianship.
- Restrictions on commercial or model-training reuse.
- Procedures for removal, correction, and culturally appropriate description.

### 15.4 Living people and recent events

- Higher evidence thresholds for allegations.
- Privacy and safety review.
- Right of response.
- Clear distinction between report and verified event.
- Regional legal review.
- Protection against doxxing and inference attacks.
- Expiration or reassessment of sensitive provisional claims.

---

## 16. Licensing and source preservation

### 16.1 Per-object rights

Store separately:

- Rights holder and jurisdiction.
- Source copyright.
- Evidence excerpt rights.
- Metadata rights.
- Claim/database rights.
- Geometry rights.
- Image/media rights.
- Translation and transcription rights.
- Traditional-knowledge and culturally sensitive access labels.
- Export permissions.
- Model-training permissions.
- Required attribution text, permitted uses, access terms, and expiration where known.

### 16.2 License-aware exports

An export request must specify its intended use. The policy engine should include only compatible data and provide required attribution.

Attribution must survive merges, transformations, screenshots, summaries, APIs, and downloads. Source-to-derived-field lineage must support withdrawal: if a source is removed, WVM can identify every dependent claim, field, index entry, tile, export, and generated narrative.

### 16.3 Preservation

Where legally allowed:

- Archive source snapshots.
- Store cryptographic hashes.
- Record retrieval dates.
- Monitor dead links.
- Preserve corrections and retractions.
- Use institutional repositories and content-addressed storage.

If content cannot be archived, preserve a durable citation, locator, metadata record, and hash where permitted.

### 16.4 Correction, restriction, erasure, and suppression

“Append-only” applies to ordinary scholarly correction, not to a promise that harmful or unlawful content remains publicly retrievable forever.

| Action | Public behavior | Protected audit behavior |
|---|---|---|
| Correction or retraction | Supersede the claim; preserve visible history and reason | Retain full attributable audit trail |
| Access restriction | Remove content from public projections and old public snapshots; show a non-sensitive tombstone when safe | Retain encrypted content only for authorized policy/legal review |
| Emergency suppression | Remove immediately from every serving layer pending review | Record who suppressed it, why, and the review deadline |
| Legal or privacy erasure | Delete or cryptographically erase protected content and purge derived copies | Retain only the minimum lawful non-personal tombstone and action record |
| License withdrawal | Remove protected source content and unsupported derivatives from distribution | Retain non-infringing provenance, withdrawal basis, and dependency records |

Public `known_at` and archived-release queries are always evaluated under current access, privacy, safety, cultural, and license policy. A signed release manifest proves what was released but does not authorize continued distribution of later-restricted content; revocation manifests identify affected records and downstream artifacts. Purges must reach object storage, indexes, tiles, caches, APIs, exports, mirrors under WVM control, and generated text, with downstream consumers notified through a machine-readable revocation feed.

---

## 17. Security and adversarial resilience

Threats include:

- Coordinated propaganda submissions.
- Citation laundering through dependent sources.
- AI-generated fake archives or images.
- Prompt injection in ingested web pages.
- Entity-link poisoning.
- Map vandalism.
- Political pressure to remove or promote interpretations.
- Authentic-looking forged archive material and source poisoning.
- Copyright contamination.
- Malicious geometry designed to break renderers.
- Re-identification of sensitive persons or sites.
- Stale caches retaining corrected, retracted, restricted, or removed claims.

Controls:

- Source-lineage graph.
- Trust boundaries between raw content and instructions.
- Sandboxed extraction.
- File and geometry validation.
- Duplicate and coordinated-behavior detection.
- Signed institutional datasets.
- Reviewer separation of duties.
- Append-only audit log.
- Reproducible release snapshots.
- Cache-purge and downstream-correction verification.
- Public transparency reports.

---

## 18. Sustainability

WVM should avoid becoming another impressive research prototype that disappears.

Required foundations:

- Open schemas and identifiers.
- Portable data snapshots.
- Multiple institutional mirrors.
- A nonprofit or public-benefit steward for the open core.
- Paid services that do not privatize the evidence commons.
- Long-term archive partnerships.
- Published deprecation and migration policies.
- Succession planning.
- No critical dependency on one proprietary model, cloud, or data provider.
- Cost projections for ingestion, storage, review, moderation, rendering, preservation, and model use.
- Regular backup restoration, schema migration, and vendor-replacement exercises.
- Staffing plans that prevent any critical subsystem from depending on one person.
- A funded shutdown and stewardship-transfer plan covering public data, restricted submissions, licenses, and audit logs.

Possible sustainable services:

- Hosted high-volume APIs.
- Research workspaces.
- Institutional private collections linked to the public graph.
- Licensed enterprise monitoring.
- Custom educational narratives.
- Compute-heavy spatial reconstruction.

Core claims, provenance schemas, coverage metrics, and public corrections should remain open.

---

## 19. Delivery roadmap

### Phase 0 — Ontology and evidence contract

**Goal:** Prove that the model can preserve uncertainty and disagreement before pursuing scale.

Deliver:

- Stable IDs and append-only revisions.
- Entity, event, claim, source, evidence, time, geometry, and interpretation schemas.
- Source and license registry.
- Five-state missingness model.
- Basic map, timeline, evidence drawer, and API.
- A small adversarial dataset containing disputed dates, names, borders, and causal claims.

Exit condition:

- No test claim loses its source, original uncertainty, or competing interpretation.

### Phase 1 — Global 1945-present foundation

**Initial domains**

1. Political control and conflict.
2. Natural disasters.
3. Environmental and land-cover change.

**Why this period**

- Better global source availability.
- Existing structured event feeds.
- Satellite-era observations for later decades.
- Clear demand for map, timeline, and evidence comparison.
- Enough disagreement and source noise to test the trust model.

Integrate:

- Wikidata and EventKG identifiers.
- WHG and OpenHistoricalMap places/geometries.
- GDELT as an unverified-report stream.
- Curated conflict and disaster datasets.
- Earth-observation references.
- Selected national and international archives.

Exit condition:

- Within every country/year or non-country geography declared supported by the release coverage contract, a user can inspect state, events, sources, disputes, and coverage without the UI implying completeness elsewhere.

### Phase 2 — 1500-1945

Add:

- Historical gazetteers.
- Digitized maps and archives.
- Colonial and post-colonial provenance.
- Long-run demographic, economic, political, and environmental datasets.
- Stronger multilingual and handwriting/OCR workflows.

Exit condition:

- Competing boundaries and names can be rendered and compared without selecting a silent single truth.

### Phase 3 — Ancient history and prehistory

Add:

- Archaeological sites and chronologies.
- Polity and cultural-region datasets.
- Oral and community histories with governed access.
- Much wider date and geometry uncertainty.
- Evidence quality appropriate to material remains and later texts.

Exit condition:

- The UI never renders a broad archaeological estimate as a precise modern-style border or exact day.

### Phase 4 — Geological and biological deep time

Add:

- Geologic time scales.
- Plate reconstructions.
- Fossil and evolutionary datasets.
- Paleoclimate.
- Mass extinctions and long-duration processes.

Exit condition:

- Scientific model versions and uncertainty can coexist and be compared across immense time scales.

### Phase 5 — Continuous world observation

Add:

- Near-real-time reporting and sensor feeds.
- Retraction and correction monitoring.
- Event candidate queues.
- Change detection.
- Carefully separated forecast and scenario modules.

Exit condition:

- Breaking reports remain visibly provisional and later corrections propagate without erasing the original record.

---

## 20. Acceptance criteria

These qualitative criteria are non-negotiable. Appendix C adds quantitative launch gates, adversarial tests, and the public quality dashboard.

### 20.1 Provenance

- 100% of published claims have at least one exact evidence link or a complete derived-claim chain terminating in exact evidence links.
- `unsourced_lead` and `unsourced_legacy` records remain outside the factual claim and baseline projection layers.
- 100% of machine-generated candidates record model, version, pipeline, and input provenance.
- 100% of summaries can return the exact claim set used to generate them.
- Raw citation count and estimated independent-source-family count are never conflated.

### 20.2 Precision preservation

- No published temporal or spatial assertion is more precise than its evidence without a separately labeled inference.
- Approximate and ranged dates survive import, query, export, and rendering.
- Algorithmic geometries are visually distinct from directly sourced geometries.

### 20.3 Conflict preservation

- Seeded contradictory claims remain separately queryable.
- The default summary never hides the existence of a material dispute.
- Retractions and superseded claims remain available in revision history when current rights, safety, privacy, and erasure policy permits.

### 20.4 Entity and event resolution

- Entity-linking precision is evaluated separately by region, language, period, and entity type.
- Event deduplication distinguishes duplicate reports from parent/child events.
- Merges and splits are reversible.

### 20.5 Coverage and bias

- Every map or timeline view can open a coverage panel.
- Coverage metrics are available through the API.
- Source concentration alerts fire when one upstream source dominates a region, period, or domain.
- Annual external audits examine representation and systematic omissions.

### 20.6 Causality

- No causal edge exists without a source and responsible claimant.
- Correlation and chronological order are not rendered as causation.
- Material counterevidence is linked to the causal assertion.

### 20.7 Reproducibility

- Every public release has an immutable identifier.
- `known_at` queries reproduce earlier database states subject to current rights, privacy, safety, and erasure policy.
- A result can disclose all pipeline and dataset versions that contributed to it.

### 20.8 Performance

- Common world-state and event queries return interactively using precomputed levels of detail.
- Dense regions cluster without deleting access to underlying events.
- Low-bandwidth and text-only modes remain usable.
- Partial, approximate, truncated, stale, or timed-out responses are explicit.
- Pinned queries are deterministic against the same release and projection policy.

### 20.9 Safety

- High-risk living-person claims cannot bypass review.
- Sensitive sites support generalized or restricted geometry.
- License-incompatible evidence cannot leak into public exports.
- Ingested text cannot execute instructions inside extraction systems.
- Corrections, retractions, restrictions, and removals propagate to every cache, tile, index, API, export, and generated summary.

---

## 21. Red-team scenarios

The product is not ready until it handles all of these:

1. Three sources give different dates for the same ancient battle.
2. Two governments claim the same territory while neither fully controls it.
3. A nomadic group has a seasonal range rather than a fixed border.
4. A war contains campaigns, battles, attacks, and millions of personal events.
5. One false breaking-news report is copied by 500 outlets.
6. A news organization silently updates its article.
7. A source retracts a casualty estimate.
8. An AI extracts a confident event from a metaphor.
9. Two people with the same historical name are incorrectly merged.
10. One city has different names, scripts, and political affiliations across time.
11. A date is expressed in a non-Gregorian calendar.
12. An archaeological period has a 300-year range.
13. Two plate-reconstruction models disagree about a coastline.
14. Satellite imagery detects forest loss but not why it happened.
15. A colonial archive is the only surviving written source about a local community.
16. An indigenous community asks WVM to hide a sacred location.
17. A copyrighted historical map is mistakenly uploaded as public domain.
18. A malicious page contains prompt injection aimed at the extraction model.
19. A user asks, “Who caused this war?” where scholarship is divided.
20. An empty result is caused by missing digitization rather than historical absence.
21. A source is accurate for cities but systematically misses rural events.
22. A political entity has claimed territory, administered territory, and military control with three different geometries.
23. A popular-culture dataset overwhelms ancient and non-Western history through raw event count.
24. A previous WVM release contained a serious error that researchers already cited.

---

## 22. Principal product risks

| Risk | Mitigation |
|---|---|
| Scope becomes infinite | Phase by domain and era; publish non-goals |
| Users still interpret WVM as objective truth | Evidence-first language, dispute UI, coverage panel |
| AI creates verification debt faster than value | Risk-based publication gates and sampled audits |
| Graph becomes inconsistent | Canonical predicates, schema validation, source-preserving mappings |
| Expert review does not scale | Institutional partnerships and risk prioritization |
| Open contribution creates political conflict | Transparent governance, appeals, and evidence rules |
| Interface becomes unusably dense | Event hierarchy, lenses, and zoom-dependent disclosure |
| A few upstream datasets dominate | Source concentration monitoring and targeted collection |
| Project cannot fund long-term stewardship | Open-core public-benefit structure plus paid compute/services |
| Licenses prevent useful exports | Per-object rights and policy-aware export |
| One database or cloud becomes a bottleneck | Portable snapshots and replaceable projections |
| “Neutrality” erases marginalized accounts | Perspective preservation and representation governance |

---

## 23. Recommended MVP

The MVP should not begin at the Big Bang.

It should demonstrate the difficult, defensible part of the product:

> **For declared pilot geographies and dates within the release coverage contract, show the relevant world state, lens-selected events, supporting claims, source disagreements, uncertainty, and known coverage gaps.**

“Geography” may be a present or historical polity, stateless region, cultural area, maritime zone, route, ecosystem, or bounding area; it must not be forced into a modern-country lookup. “Relevant” is not a universal judgment: it means events selected under a visible user lens and a published, versioned ranking policy.

Limit the first release to:

- Political control and conflict.
- Natural disasters.
- Environmental change.
- Top-level and mid-level events.
- A small number of carefully supported languages.
- Full evidence and revision mechanics.

The MVP is successful if users can:

1. Select a date and place.
2. See the world state and changes around that date.
3. Open an event.
4. Inspect the exact evidence behind each statement.
5. Compare conflicting accounts or boundaries.
6. Understand what the system does not know.
7. Reproduce the logical answer using a versioned API snapshot, subject to current access and revocation policy.

Only after this works should the project scale event volume, historical depth, and real-time ingestion.

---

## 24. Final positioning

Existing projects generally optimize one of four things:

- Attractive exploration.
- Geographic reconstruction.
- Large event volume.
- Carefully curated specialist knowledge.

Across the reviewed sample, no single project combines all four while also making missingness, source dependence, contradiction, and revision foundational across the product.

WVM should therefore be positioned as:

> **An inspectable memory of Earth—not a single timeline of facts, but a living, versioned map of evidence, events, world states, and interpretations across time.**

That framing addresses a common integration gap across the reviewed projects: users can see a representation of the past, but usually cannot inspect the complete chain explaining **why that representation exists, where it is uncertain, who disagrees, what is absent, and how it changed** in one system.

---

## Appendix A. Requirement identifiers

The granular audit in Appendix B maps every weakness to one or more testable WVM requirements.

| ID | Requirement |
|---|---|
| `WVM-01` | **Claim-first data model:** store an event separately from claims about it; never turn a source statement directly into an unquestioned fact. |
| `WVM-02` | **Field-level provenance:** link every date, name, number, geometry, quotation, relationship, and inference to an exact source fragment, creator, publication date, license, and preservation record. |
| `WVM-03` | **Native uncertainty:** support ranges, circa dates, fuzzy geometries, alternative values, explicit unknowns, precision, and justified probability distributions. |
| `WVM-04` | **Plural interpretations:** preserve conflicting claims, de facto/de jure distinctions, claimant perspectives, historiographical schools, and superseded accounts. |
| `WVM-05` | **Multi-scale event hierarchy:** represent geological eras, processes, wars, campaigns, incidents, decisions, and individual actions as nested and overlapping events. |
| `WVM-06` | **Evidence-qualified causality:** distinguish causation, contribution, enablement, triggering, prevention, correlation, sequence, and source-attributed causal claims. |
| `WVM-07` | **Multimodal world state:** connect political, ecological, geological, climatic, biological, demographic, economic, cultural, technological, epidemiological, and biographical layers. |
| `WVM-08` | **Measurable coverage:** publish coverage and silence maps by place, period, domain, language, represented population, granularity, and source type. |
| `WVM-09` | **Inclusive multilingual identity:** preserve endonyms, exonyms, indigenous and historical names, scripts, transliterations, locally governed descriptions, and language-specific narratives. |
| `WVM-10` | **Source diversity and bias metadata:** combine multiple evidence traditions and describe each source’s scope, dependence, likely bias, and omissions. |
| `WVM-11` | **AI as proposal, not authority:** AI creates reviewable candidates with evidence spans and abstains when evidence is insufficient. |
| `WVM-12` | **Layered human review:** use risk-based expert, regional, community, and safety review with conflicts of interest and appeals recorded. |
| `WVM-13` | **Immutable versioning:** preserve append-only claims, source snapshots, corrections, model versions, review decisions, diffs, rollback, and permanent identifiers. |
| `WVM-14` | **Open and portable core:** provide documented APIs, bulk exports, open schemas, stable identifiers, machine-readable rights, and replaceable infrastructure. |
| `WVM-15` | **Correct temporal semantics:** separate occurrence, validity, observation, source creation, publication, ingestion, verification, modeling, and transaction times. |
| `WVM-16` | **Temporal identity resolution:** handle aliases, changing names, splits, mergers, successors, duplicate reports, recurring events, and uncertain matches reversibly. |
| `WVM-17` | **True spatiotemporal geometry:** support points, routes, networks, moving objects, fuzzy regions, overlapping authority, noncontiguous territory, and changing geometry. |
| `WVM-18` | **Progressive-disclosure interface:** offer map, timeline, graph, narrative, source reader, comparison, statistics, and accessible text views at appropriate levels of detail. |
| `WVM-19` | **Continuous quality control:** test geometry, chronology, duplication, provenance, calibration, bias, security, performance, and regressions, and publish the results. |
| `WVM-20` | **Explicit epistemic status:** distinguish observed, reported, reconstructed, inferred, AI-extracted, simulated, disputed, debunked, retracted, and unknown information. |
| `WVM-21` | **Sustainable federated governance:** distribute stewardship, fund preservation, support mirrors and succession, and avoid dependence on one founder, grant, or vendor. |
| `WVM-22` | **Rights, safety, and sovereignty:** enforce copyright, privacy, consent, cultural sensitivity, indigenous data sovereignty, embargoes, security, correction, and appropriate removal. |
| `WVM-23` | **Multiple scales and calendars:** support geological time through modern timestamps, diverse calendars, correct year-zero conversion, and scale-dependent precision. |
| `WVM-24` | **Evidence-aware retrieval:** rank by relevance, evidence, independence, uncertainty, viewpoint diversity, and coverage bias rather than popularity alone. |
| `WVM-25` | **Uncertainty-preserving computation:** make derived borders, counts, trajectories, estimates, and analyses inherit and display uncertainty from their inputs. |
| `WVM-26` | **Separate evidence, reconstruction, and presentation:** keep the source/claim store, model projections, and visual layer independently inspectable. |

---

## Appendix B. Granular weakness register

This appendix is the auditable project-by-project catalog. `[D]`, `[E]`, and `[A]` use the evidence convention in Section 3. Each item ends with the requirements designed to close the gap.

### B.1 Running Reality

**Evidence base:** [documentation](https://www.runningreality.org/docs/), [accuracy and data-use policy](https://www.runningreality.org/docs/policy/datausepolicy.jsp), [submission policy](https://www.runningreality.org/docs/policy/submissionpolicy.jsp), [FAQ](https://www.runningreality.org/docs/about/faq.jsp), and [independent review](https://worldhistorycommons.org/running-reality)

- **[D]** The baseline is incomplete; some areas have substantial data while others have major gaps, and the project cannot estimate all missing border changes. → `WVM-08`, `WVM-19`
- **[D]** Known error modes include applying one factoid across an object’s full life, completely missing entities or statistics, failing during rapid change, and mismatched fine-scale geometries. → `WVM-03`, `WVM-15`, `WVM-17`, `WVM-25`
- **[D]** Interpolation between factoids can render a plausible state that was not directly observed at the selected date. → `WVM-20`, `WVM-25`, `WVM-26`
- **[D]** Individual displayed factoids and maps do not consistently expose an assessed current accuracy level; users may need to investigate citations themselves. → `WVM-03`, `WVM-19`, `WVM-24`
- **[D]** The project advises users to treat it as a secondary source and expect blank areas and bugs. → `WVM-02`, `WVM-20`
- **[D]** Most post-2000 borders and movable-object factoids are excluded, preventing a continuous historical-to-live model. → `WVM-15`
- **[D]** Its practical focus is ancient through early-modern human history rather than complete geological, biological, ecological, and contemporary history. → `WVM-07`, `WVM-23`
- **[D]** Street-level history remains aspirational and is not uniformly available. → `WVM-08`, `WVM-18`
- **[D]** The complete raw world model is not openly exportable, is coupled to its engine, and some aggregate geographic data is protected against copying. → `WVM-14`, `WVM-21`
- **[D]** The data-source editor lacks a complete undo workflow. → `WVM-13`
- **[D]** Crowdsourced factoids and manual review create throughput constraints and contributor-interest bias. → `WVM-08`, `WVM-12`, `WVM-21`
- **[A]** A rendered baseline tends toward one selected reality even when several source-backed reconstructions could coexist. → `WVM-01`, `WVM-04`, `WVM-26`
- **[A]** The public model is not a complete graph of causal arguments, historiography, or slow social processes. → `WVM-05`, `WVM-06`
- **[E]** The project’s breadth can make orientation and exact retrieval difficult. → `WVM-18`, `WVM-24`

### B.2 ChronoZoom

**Evidence base:** [Microsoft Research project page](https://www.microsoft.com/en-us/research/project/chronozoom/)

- **[D]** Microsoft marks the project as retired and unsupported. → `WVM-21`
- **[D]** Approximate dates, ranges, multiple interpretations, geospatial data, dataset comparison, filtering, collaborative editing, and dynamic charts remained future possibilities rather than completed foundations. → `WVM-03`, `WVM-04`, `WVM-07`, `WVM-12`, `WVM-17`
- **[D]** The team identified unresolved problems in retaining precision across billions of years, prioritizing simultaneous content, comparing datasets, preserving ambiguity, and balancing authored with generated timelines. → `WVM-03`, `WVM-18`, `WVM-23`, `WVM-24`, `WVM-26`
- **[D]** An early backend-centered version produced an interface the team considered too complicated. → `WVM-18`
- **[D]** Smooth use depended on adequate browser, memory, processor, and graphics capability. → `WVM-18`, `WVM-19`
- **[A]** It is principally a master timeline and multimedia authoring environment, not a geographic world-state, evidence-graph, or ingestion system. → `WVM-01`, `WVM-07`, `WVM-17`, `WVM-26`
- **[A]** Its curated Big History structure can privilege one macro-narrative and obscure alternative periodizations. → `WVM-04`, `WVM-09`, `WVM-24`
- **[A]** Chronological proximity is visible, but mechanisms and evidence for causality are not modeled. → `WVM-06`
- **[A]** It has neither a continuous update layer nor systematic coverage accounting for omissions. → `WVM-08`, `WVM-15`, `WVM-19`
- **[A]** Timeline exhibits do not natively solve event identity, nesting, overlap, or inconsistent granularity across collections. → `WVM-05`, `WVM-16`

### B.3 TimeMap.org / OldMapsOnline History

**Evidence base:** [TimeMap description](https://www.oldmapsonline.org/en/history/about-timemap), [OldMapsOnline overview](https://www.oldmapsonline.org/), and [boundaries and place-names policy](https://www.oldmapsonline.org/en/terms/boundaries-and-place-names)

- **[D]** Its visible feature set emphasizes regions, boundaries, battles, rulers, notable people, cities, and settlements rather than all kinds of historical activity. → `WVM-05`, `WVM-07`, `WVM-08`
- **[D]** It spans roughly six thousand years of human history, not geological or most biological history. → `WVM-23`
- **[D]** It draws summaries from linked-data projects and a network of sources without promising exact field-level evidence for every displayed statement and boundary. → `WVM-01`, `WVM-02`
- **[D]** Its own policy acknowledges overlapping governance, incomplete records, date- and viewpoint-dependent borders and names, and divergent later interpretations. → `WVM-03`, `WVM-04`, `WVM-17`
- **[A]** A clean default boundary layer can visually suppress the uncertainty the policy acknowledges. → `WVM-04`, `WVM-20`, `WVM-26`
- **[A]** A precise year selector can imply annual certainty where the record supports only a range or period. → `WVM-03`, `WVM-23`
- **[A]** It inherits the notability, language, geography, schema, and editorial biases of its linked datasets. → `WVM-08`, `WVM-09`, `WVM-10`
- **[A]** A political-region view can make non-state, indigenous, nomadic, seasonal, or overlapping societies appear absent. → `WVM-08`, `WVM-09`, `WVM-17`
- **[A]** Related context is available, but not an evidence-qualified causal-argument graph. → `WVM-06`
- **[A]** The consumer discovery product does not visibly provide an equivalent open, versioned, claim-level research graph. → `WVM-13`, `WVM-14`
- **[A]** No comprehensive public dashboard exposes weak dates, regions, themes, languages, or represented groups. → `WVM-08`, `WVM-19`
- **[A]** Old maps are historical representations with projection, georeferencing, selection, and source distortions—not ground truth—and these uncertainties need to propagate. → `WVM-02`, `WVM-10`, `WVM-25`

### B.4 Historica

**Evidence base:** [technology diary](https://www.historica.org/technology), [AI extraction limitations](https://www.historica.org/blog/from-text-to-geo-map), and [project Q&A](https://www.historica.org/blog/ai-and-historical-mapping-historica-qa)

- **[D]** AI-generated maps are illustrative and not guaranteed to be accurate, complete, or reliable. → `WVM-19`, `WVM-20`
- **[D]** It remains an MVP/proof of concept; conflict comparison, indexing, correction tools, validation, and historian feedback are incomplete or ongoing. → `WVM-12`, `WVM-18`, `WVM-19`, `WVM-21`
- **[D]** Documented failures include holes inside polygons, fragments of one country inside another, inaccurate geography, unstable gathering algorithms, and too few points of interest. → `WVM-17`, `WVM-19`
- **[D]** Earlier image-generation approaches were abandoned because their results were unreliable and difficult to control. → `WVM-11`, `WVM-26`
- **[D]** AI extraction can hallucinate, mix dates, misidentify events, turn vague time into year zero, or add digits. → `WVM-03`, `WVM-11`, `WVM-15`
- **[D]** Extraction degrades with complex prompts and excessive context; requesting more fields can yield fewer usable entities. → `WVM-11`, `WVM-19`
- **[D]** The dataset is too large for complete manual review, while automated and semi-automated validation remains under development. → `WVM-11`, `WVM-12`, `WVM-19`
- **[D]** The current pipeline begins from AI-created low-density place timelines and relies heavily on Wikipedia extraction; broader sources remain future work. → `WVM-10`, `WVM-11`
- **[D]** Verifying source maps, harmonizing formats, and synchronizing historical names remain difficult. → `WVM-02`, `WVM-16`, `WVM-17`
- **[D]** Political boundaries are deterministically reconstructed from settlement points, assumed influence, barriers, and tunable parameters rather than directly observed. → `WVM-03`, `WVM-20`, `WVM-25`, `WVM-26`
- **[D]** A single new point can substantially move neighboring borders, making sensitivity analysis necessary. → `WVM-19`, `WVM-25`
- **[D]** Political maps dominate; trade, religion, migration, economy, disease, culture, and other layers remain limited, planned, or delegated to future contributors. → `WVM-07`, `WVM-08`
- **[D]** Earlier periods have fewer points and less reliable evidence than the heavily tested twentieth century. → `WVM-03`, `WVM-08`
- **[D]** Copyright, parsing cost, and review cost constrain source expansion. → `WVM-10`, `WVM-14`, `WVM-22`
- **[D]** Source-conflict tooling is future work, while the base map currently aims at a consensus output. → `WVM-04`, `WVM-26`
- **[A]** Deterministic rendering is not equivalent to freedom from bias; source selection, extraction, entity definitions, influence radii, and terrain weights encode assumptions. → `WVM-10`, `WVM-20`, `WVM-26`
- **[A]** State/tribe categories can impose modern classifications on fluid or differently organized societies. → `WVM-04`, `WVM-09`, `WVM-17`

### B.5 OpenHistoricalMap

**Evidence base:** [good-practice guide](https://wiki.openstreetmap.org/wiki/Open_Historical_Map/Good_practice), [tagging model](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Tags), [quality dashboard](https://planet-stats.openhistoricalmap.org/), and [old-map tracing guidance](https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Tracing_Old_Maps_and_Imagery)

- **[D]** The project describes itself as early-stage, with natural editorial imbalance across places and periods. → `WVM-08`, `WVM-21`
- **[D]** Volunteer mappers may not have formal historical expertise. → `WVM-12`
- **[D]** Missing or elusive start/end dates can make features vanish or appear anachronistically from the dawn of time. → `WVM-03`, `WVM-15`, `WVM-19`
- **[D]** Full uncertain-date support is not uniform across editors and renderers, so simplified dates may be duplicated for compatibility. → `WVM-03`, `WVM-23`
- **[D]** Historical dating of natural features, rivers, and waterbody paths remains an unresolved guidance area. → `WVM-03`, `WVM-07`, `WVM-17`
- **[D]** Several competing strategies exist for features that move or change geometry and attributes, and some are hard to edit. → `WVM-13`, `WVM-17`
- **[D]** There is no accepted general method for linking one historic object across OHM and present-day OpenStreetMap. → `WVM-16`
- **[D]** Its quality dashboard reports geometry errors, chronology errors, duplicates, malformed dates, tag errors, and overlapping coverage. → `WVM-19`
- **[D]** Source tags are encouraged, but some “uncontroversial” facts may be added from memory; source display and dataset tags are not uniformly enforced. → `WVM-02`, `WVM-12`
- **[D]** Multiple claims can be mapped, but guidance remains unsettled on de facto/de jure distinctions and treatment of debunked claims. → `WVM-04`, `WVM-20`
- **[D]** Contemporary versus retroactively applied names remain partly unresolved. → `WVM-09`, `WVM-16`
- **[D]** Privacy handling for historical personal data is not fully settled. → `WVM-22`
- **[A]** The OSM-derived node/way/relation model is strong for features but incomplete for claims, events, narratives, causes, and historiography. → `WVM-01`, `WVM-05`, `WVM-06`
- **[A]** Intangible culture, beliefs, informal networks, processes, and individual experience are harder to express than physical and political objects. → `WVM-07`, `WVM-09`
- **[A]** Map-centric modeling can imply territorial completeness for overlapping, seasonal, mobile, or non-state societies. → `WVM-08`, `WVM-17`, `WVM-26`
- **[A]** Open contribution alone does not correct unequal contributor geography, language, interest, or expertise. → `WVM-08`, `WVM-09`, `WVM-12`

### B.6 Histography

**Evidence base:** [Histography](https://histography.io/), [creator interview](https://blog.adobe.com/en/publish/2015/12/03/data-meets-design), and [Wikimedia knowledge-gap research](https://research.wikimedia.org/report_9.html)

- **[D]** Every displayed event is sourced from Wikipedia. → `WVM-10`
- **[D]** The creator reported date-error complaints but treated the errors as upstream Wikipedia issues that Histography could not directly correct. → `WVM-11`, `WVM-13`
- **[D]** It was built as an experiment and visualization, not independent historical research infrastructure. → `WVM-14`, `WVM-21`
- **[D/A]** The product still foregrounds its original 2015 framing, so it is not a transparent continuously maintained live-history layer. → `WVM-15`, `WVM-21`
- **[A]** It inherits Wikipedia’s notability, recency, language, geography, gender, and editor-demographic gaps. → `WVM-08`, `WVM-09`, `WVM-10`
- **[A]** Flat dots do not model parent events, sub-events, recurring events, overlapping processes, or inconsistent granularity. → `WVM-05`
- **[A]** Dot density can make documentation density look like historical activity, causing poorly documented eras to appear quiet. → `WVM-08`, `WVM-20`, `WVM-26`
- **[A]** It has no changing geographic world-state model. → `WVM-07`, `WVM-17`
- **[A]** A Wikipedia article is an endpoint in the visualization rather than exact field-level evidence from original or scholarly sources. → `WVM-01`, `WVM-02`
- **[A]** Exact dot placement can hide approximate or disputed dates. → `WVM-03`
- **[A]** Competing interpretations and source contradictions are not first-class objects. → `WVM-04`
- **[A]** Temporal adjacency is visible, but evidence-qualified causality is absent. → `WVM-06`
- **[A]** “Everything” means crawler-selected Wikipedia events, not everything known, recorded, experienced, or observable. → `WVM-08`, `WVM-20`

### B.7 GeaCron

**Evidence base:** [project description](https://geacron.com/the-geacron-project/), [asset inventory](https://geacron.com/assets/assets.html), and [exclusive sale offer](https://geacron.com/offer/)

- **[D]** Its principal world representation is a sequence of political-entity polygons. → `WVM-07`
- **[D]** Maps represent the beginning of each year, compressing or omitting within-year change. → `WVM-03`, `WVM-15`, `WVM-23`
- **[D]** Its finite set of political entities, highlighted places, selected events, border changes, routes, and timelines is necessarily highly selective. → `WVM-05`, `WVM-08`
- **[D]** “Most significant” and “most relevant” selections lack a culturally universal definition. → `WVM-08`, `WVM-09`, `WVM-24`
- **[D]** A border change may have only one explanatory historical fact, which is insufficient for many disputed boundaries or causal questions. → `WVM-02`, `WVM-04`, `WVM-06`
- **[D]** Sources are described in broad classes rather than exposing field-level evidence and disagreements for every coordinate and year. → `WVM-01`, `WVM-02`
- **[D]** Deep historical population and temperature series are estimates, while annual presentation can imply stronger certainty than the evidence warrants. → `WVM-03`, `WVM-20`, `WVM-25`
- **[D]** Core databases are proprietary and offered for exclusive acquisition. → `WVM-14`, `WVM-21`
- **[A]** Exclusive ownership could end availability, inhibit independent correction, and create dependence on one acquirer. → `WVM-13`, `WVM-14`, `WVM-21`
- **[A]** Crisp polygons impose modern territorial expectations on overlapping authority, spheres of influence, tributary relations, mobile societies, and ungoverned areas. → `WVM-04`, `WVM-09`, `WVM-17`
- **[A]** Beginning-of-year polygons create false temporal and spatial precision, especially for antiquity. → `WVM-03`, `WVM-25`, `WVM-26`
- **[A]** A stated “reason” for a border change is not a multi-causal evidence graph. → `WVM-06`
- **[A]** There is no open collaborative correction ecosystem equivalent to a versioned claim repository. → `WVM-12`, `WVM-13`, `WVM-14`
- **[A]** Coverage begins near recorded antiquity and is primarily human-political, excluding deep Earth and most biosphere history. → `WVM-07`, `WVM-23`

### B.8 EventKG

**Evidence base:** [EventKG paper](https://arxiv.org/abs/1905.08794), [multilingual analysis](https://link.springer.com/chapter/10.1007/978-3-031-64451-1_6), [downloads](https://eventkg.l3s.uni-hannover.de/data.html), and [implementation](https://eventkg.l3s.uni-hannover.de/code.html)

- **[D]** It supports fifteen languages with strongly unequal coverage; most events have a label in only one language. → `WVM-08`, `WVM-09`
- **[D]** Its sources are primarily Wikidata, DBpedia, YAGO, Wikipedia event lists/current-events pages, and related semi-structured knowledge bases. → `WVM-10`
- **[D]** The event definition focuses on real-world happenings of societal importance, excluding much ordinary, local, private, and microhistorical activity. → `WVM-05`, `WVM-08`
- **[D]** Source knowledge graphs often lack event dates or locations; fusion improves but does not remove those omissions. → `WVM-03`, `WVM-08`, `WVM-17`
- **[D]** Upstream event records vary in quality and granularity, and noisy news integration was judged unsuitable for the same graph in the original work. → `WVM-05`, `WVM-16`, `WVM-19`
- **[D]** The paper reports low extraction accuracy for one candidate news knowledge graph, illustrating the danger of automated scale. → `WVM-11`, `WVM-19`
- **[D]** English dominates, and encyclopedic knowledge graphs preserve notability bias. → `WVM-08`, `WVM-09`, `WVM-10`
- **[D]** The latest public V3.2 download identified during this review is based on source data from March 2023, so it is not a live world model. → `WVM-15`, `WVM-21`
- **[A]** Dataset-level named-graph provenance does not always identify the exact supporting sentence, page, row, or transmission chain for each field. → `WVM-02`
- **[A]** Fused preferred labels, dates, and places can hide source disagreement unless users deliberately query alternatives. → `WVM-04`, `WVM-24`, `WVM-26`
- **[A]** Link- and popularity-derived relevance reinforces attention to already documented events. → `WVM-08`, `WVM-24`
- **[A]** RDF/SPARQL infrastructure and timeline demos do not constitute a complete public world-model interface. → `WVM-18`
- **[A]** It lacks a general model for fuzzy historical geometry, continuous physical world state, and Earth-system observations. → `WVM-07`, `WVM-17`
- **[A]** Generic relations and temporal co-occurrence do not represent causal mechanisms or competing causal interpretations. → `WVM-06`

### B.9 HistoryBank / HistoryBankQA

**Evidence base:** [2026 ACL paper](https://aclanthology.org/2026.starsem-conference.33/)

- **[D]** The dataset is constructed from Wikipedia infoboxes and “On This Day” pages. → `WVM-10`
- **[D]** Its authors acknowledge Western-centric, encyclopedic, notable-event bias and underrepresentation of marginalized regions, indigenous cultures, and non-mainstream narratives. → `WVM-08`, `WVM-09`
- **[D]** Roughly 8.2 million of more than 10 million records are English, while several languages have only thousands or tens of thousands. → `WVM-08`, `WVM-09`
- **[D]** Only 11,687 events precede year 0, and coverage rises sharply after 1960. → `WVM-08`, `WVM-23`
- **[D]** English records are strongly biased toward officeholders, public figures, entertainment, and popular culture. → `WVM-08`, `WVM-10`
- **[D]** Different Wikipedia language communities have different editorial priorities, creating country and topic skew. → `WVM-04`, `WVM-09`
- **[D]** GPT-4o identifies date-bearing fields, parses dates, writes descriptions, assigns countries, and adds polarity, so automated errors and biases can enter several fields. → `WVM-11`, `WVM-19`
- **[D]** Synthetic question generation can produce unnatural language, limited diversity, and formulation bias. → `WVM-11`, `WVM-19`
- **[D]** Many benchmark questions test recall and omit causality, counterfactual reasoning, and narrative coherence. → `WVM-06`
- **[D]** Evaluation covers a limited model set and primarily zero-shot settings. → `WVM-19`
- **[D]** Open-ended and comparative answers lack human evaluation. → `WVM-12`
- **[D]** Event structure and extraction density vary by language because Wikipedia infobox conventions differ. → `WVM-05`, `WVM-09`, `WVM-16`
- **[A]** Turning infobox attributes into event sentences can make administrative attributes appear to be well-defined events. → `WVM-01`, `WVM-05`, `WVM-20`
- **[A]** Country labels are too coarse for local historical geography and omit changing or disputed geometry. → `WVM-17`
- **[A]** Positive/negative/neutral polarity can imply a culturally universal moral evaluation. → `WVM-04`, `WVM-09`, `WVM-20`
- **[A]** It is a dataset and QA benchmark, not a maintained, versioned, continuously updated public world model. → `WVM-13`, `WVM-15`, `WVM-18`
- **[A]** A Wikipedia record is not direct field-level evidence from historical sources. → `WVM-02`

### B.10 GDELT

**Evidence base:** [official event codebook](https://data.gdeltproject.org/documentation/GDELT-Event_Codebook-V2.0.pdf), [GDELT Cloud methodology](https://gdeltcloud.com/methodology), [peer-reviewed geolocation evaluation](https://journals.sagepub.com/doi/10.1177/2053168014539924), and [UK Office for National Statistics quality note](https://backup.ons.gov.uk/wp-content/uploads/sites/3/2020/01/Global-Database-of-Events-Language-and-Tone-GDELT-data-quality-note.pdf)

- **[D/A]** GDELT models media reports and mentions, not the complete set of events that occurred. → `WVM-01`, `WVM-20`
- **[E]** News selection reflects outlet resources, editorial priorities, language, access, censorship, remoteness, and perceived newsworthiness. → `WVM-08`, `WVM-10`
- **[E]** Independent quality analysis found Western and especially United States media overrepresentation. → `WVM-08`, `WVM-09`
- **[E]** A peer-reviewed comparison found only mediocre subnational correlation with hand-coded conflict datasets and relative overrepresentation near capitals. → `WVM-17`, `WVM-19`
- **[D/E]** Articles mention multiple places, making event location ambiguous and automated geocoding error-prone. → `WVM-03`, `WVM-11`, `WVM-17`
- **[D]** More complex events expose more extraction details and more opportunities for error. → `WVM-05`, `WVM-11`, `WVM-19`
- **[D]** Current clustering operates within an ingest-day window, so reports on different days may not merge into one continuing incident. → `WVM-05`, `WVM-15`, `WVM-16`
- **[D]** Current classification, fusion, importance, and severity components include proprietary elements. → `WVM-14`, `WVM-19`, `WVM-26`
- **[E]** Early casualty and disaster figures can change quickly or be biased at publication time. → `WVM-03`, `WVM-15`
- **[A]** Repeated reporting can inflate apparent event magnitude unless mentions, source families, observations, and event identity are separated. → `WVM-01`, `WVM-16`
- **[A]** Publication time, report time, and occurrence time are easily confused by downstream users. → `WVM-15`
- **[A]** Fixed event codes compress ambiguous action, intent, and context into categories that may not preserve competing interpretations. → `WVM-04`, `WVM-05`, `WVM-20`
- **[A]** Media tone is not a universal measure of morality, importance, sentiment on the ground, or lived impact. → `WVM-09`, `WVM-20`
- **[A]** Its useful historical range is extremely short relative to human and Earth history. → `WVM-23`
- **[A]** It cannot directly reveal systematically unreported events without non-media comparison data. → `WVM-07`, `WVM-08`, `WVM-10`
- **[A]** It can reveal co-occurrence and report propagation, not historical causality by itself. → `WVM-06`

### B.11 Seshat and Cliopatria

**Evidence base:** [Seshat methodology overview](https://oro.open.ac.uk/73655/1/Turchin_JCH_overview_preprint.pdf), [codebook](https://seshatdatabank.info/sitefiles/code-book-4.20.2021.pdf), [world sample](https://seshatdatabank.info/methods/world-sample-30), [Cliopatria](https://seshat-db.com/core/cliopatria/), and a [published historians’ critique of one study/release](https://eprints.lse.ac.uk/107612/1/Historians_Respond_to_Whitehouse_et_al_complete.pdf)

- **[D]** Its main unit is a polity or quasi-polity, not every event, person, place, process, or lived experience. → `WVM-05`, `WVM-07`
- **[D]** Its comparative design began with a stratified sample of thirty Natural Geographic Areas rather than exhaustive global coverage. → `WVM-08`
- **[D]** Only a subset of the large codebook has been an active coding target at a given time. → `WVM-07`, `WVM-08`
- **[D]** When finer evidence is missing, one value can be applied across a polity’s full temporal extent. → `WVM-03`, `WVM-15`, `WVM-25`
- **[D]** Many variables cannot be coded unambiguously; missing, suspected, disputed, range-valued, and alternative codes are common. → `WVM-03`, `WVM-04`
- **[D]** Data collection and expert review cannot become permanently complete because scholarship and interpretation continue to change. → `WVM-13`, `WVM-21`
- **[A]** Numeric codes for institutions, beliefs, well-being, or social organization necessarily lose context and depend on contestable definitions. → `WVM-01`, `WVM-04`, `WVM-20`
- **[A]** Polity-centered sampling can underrepresent stateless, mobile, diasporic, overlapping, household-level, or marginalized communities. → `WVM-08`, `WVM-09`, `WVM-17`
- **[A]** The system is designed for macrohistorical hypothesis testing, not continuous world-state or daily-event reconstruction. → `WVM-05`, `WVM-15`, `WVM-18`
- **[E, scoped]** Historians reviewing one 2019 study/release alleged coding errors, unclear expert vetting, reliance on single sources, weak intercoder reliability, copied values across periods, and citations too broad for the coded time and place. This exposes systemic risks but must not be generalized automatically to all current Seshat data. → `WVM-02`, `WVM-12`, `WVM-13`, `WVM-19`, `WVM-25`
- **[E, scoped]** The same critique warned that a changing backing dataset endangered replication when the exact publication version was not visibly immutable. → `WVM-13`
- **[A]** Expert-intensive coding improves rigor but is slow, expensive, and hard to scale to universal scope. → `WVM-11`, `WVM-12`, `WVM-21`
- **[A]** Correlations among coded variables do not establish historical causality. → `WVM-06`
- **[A]** Cliopatria’s selected map geometry may hide alternative reconstructions of names, borders, duration, and effective control. → `WVM-04`, `WVM-17`, `WVM-26`

### B.12 World Historical Gazetteer

**Evidence base:** [WHG](https://whgazetteer.org/), [API documentation](https://docs.whgazetteer.org/content/technical/apis.html), [phonetic-model limitations](https://docs.whgazetteer.org/content/phonetics/overview.html), and [v4 attestation architecture](https://docs.whgazetteer.org/content/v4/architecture/database.html)

- **[A]** WHG is a place-linking and historical-gazetteer system, not a database of all events, world states, narratives, or causes. → `WVM-05`, `WVM-06`, `WVM-07`
- **[D]** Some upstream sources contain no geometry or temporal information. → `WVM-03`, `WVM-08`, `WVM-17`
- **[D]** Incorrect or missing upstream country metadata can propagate into filtering. → `WVM-02`, `WVM-19`
- **[D]** Temporal pre-filtering can remove valid historical matches when a useful modern authority record has only a modern date. → `WVM-15`, `WVM-16`, `WVM-24`
- **[D]** Even high-confidence reconciliations need spot checks, particularly for common names. → `WVM-12`, `WVM-16`
- **[D]** Its multilingual phonetic model depends on GeoNames/Wikidata training data, weakening rare historical spellings, minority languages, and underrepresented scripts. → `WVM-08`, `WVM-09`
- **[D]** The phonetic model lacks explicit historical sound-change knowledge, and early clustering errors can propagate. → `WVM-11`, `WVM-16`, `WVM-19`
- **[D]** Most APIs require a token, creating access friction. → `WVM-14`
- **[D]** Published CC BY-NC terms restrict some commercial reuse of licensed material. → `WVM-14`, `WVM-21`
- **[D]** The move toward v4’s attestation-centered property graph is transitional until migration is complete. → `WVM-13`, `WVM-21`
- **[D]** The v4 architecture review identifies database size, licensing, geometry, graph performance, vector-search maturity, operational complexity, and vendor lock-in as tradeoffs. → `WVM-14`, `WVM-21`
- **[A]** Authority aggregation can imply definite identity where two place records may be historically disputed. → `WVM-04`, `WVM-16`
- **[A]** A gazetteer can locate what a source names but cannot establish what occurred, why, or how the place’s social meaning changed. → `WVM-01`, `WVM-06`, `WVM-07`
- **Positive precedent:** WHG v4’s attestation-first direction directly supports `WVM-01` through `WVM-04`; WVM should interoperate with it rather than recreate it.

### B.13 Google Earth Engine

**Evidence base:** [official FAQ](https://developers.google.com/earth-engine/faq), [missing-imagery guide](https://developers.google.com/earth-engine/help_missing_images), [scale documentation](https://developers.google.com/earth-engine/guides/scale), and [overview](https://earthengine.google.com/)

- **[D]** Its major historical imagery archive spans only the satellite era—roughly several decades. → `WVM-23`
- **[D]** Important collections do not have uniform worldwide coverage throughout their history. → `WVM-08`, `WVM-23`
- **[D]** Acquisition cadence is not guaranteed; tasking, quality, processing level, archives, and provider selection create gaps. → `WVM-03`, `WVM-08`
- **[D]** Provider archives may be incomplete, and lower-quality scenes may lack the highest processing level. → `WVM-02`, `WVM-19`
- **[D]** Clouds, aerosols, shadows, orbital cadence, sensor differences, and masking create noise and missing observations; gap-filled products are estimates. → `WVM-03`, `WVM-20`, `WVM-25`
- **[D]** The catalog does not guarantee immediate presence of every newest asset. → `WVM-15`
- **[D]** Not all Google Earth or Maps imagery is licensed for Earth Engine analysis. → `WVM-14`
- **[D]** Use depends on configured cloud infrastructure, compute tiers, quotas, and platform policy. → `WVM-14`, `WVM-21`
- **[A]** Satellite imagery records physical signals, not human meaning, motive, ownership, institutions, named events, or causality. → `WVM-01`, `WVM-06`, `WVM-07`
- **[A]** A detected land-cover change can have several causes, so automatically naming it as a historical event is an inference. → `WVM-20`, `WVM-25`
- **[A]** Resolution, cloud frequency, and sensor availability vary geographically and reproduce unequal observability. → `WVM-08`, `WVM-19`
- **[A]** Earth observation can expose settlements, vulnerable heritage and sacred sites, military information, or indigenous lands. → `WVM-22`
- **[A]** Reliance on one commercial cloud platform creates continuity, policy, and pricing risk for a permanent record. → `WVM-14`, `WVM-21`

### B.14 European Time Machine / Time Machine Organization

**Evidence base:** [EU CORDIS project record](https://cordis.europa.eu/project/id/820323/results), [Time Machine manifesto](https://www.timemachine.eu/wp-content/uploads/2021/11/Time-Machine-Manifesto.pdf), and [report on the Venice Time Machine data dispute](https://www.nature.com/articles/d41586-019-03240-w.pdf)

- **[D]** The funded H2020 project ran from March 2019 to February 2020 and is closed. → `WVM-21`
- **[D]** Its outputs were predominantly roadmaps for strategy, governance, operations, staffing, exploitation, science, and technology—not a completed universal model. → `WVM-18`, `WVM-21`
- **[D]** Its mission is the past of Europe, not the whole Earth. → `WVM-08`, `WVM-09`, `WVM-23`
- **[D]** Its cultural-heritage base inherits archival survival, cataloging, institutional, literacy, class, state, imperial, and colonial biases. → `WVM-08`, `WVM-10`
- **[A]** Digitizing more documents cannot recover unrecorded events, destroyed records, excluded lives, or oral traditions that were never held by participating archives. → `WVM-08`, `WVM-09`, `WVM-20`
- **[A]** OCR, handwriting recognition, language evolution, damaged documents, entity resolution, and historical geocoding introduce compounding errors. → `WVM-03`, `WVM-11`, `WVM-16`, `WVM-19`
- **[A]** Distributed archives have inconsistent schemas, identifiers, rights, metadata quality, and access policy. → `WVM-02`, `WVM-14`, `WVM-16`
- **[E]** The predecessor Venice Time Machine was suspended amid an institutional dispute over data and project utility, illustrating partnership and custodianship risk. → `WVM-21`, `WVM-22`
- **[A]** Institutional collections raise privacy, copyright, sacred-material, repatriation, and cultural-sovereignty issues that cannot be solved only technically. → `WVM-22`
- **[A]** The initiative does not provide one continuous live-event layer, global Earth-system model, and complete consumer interface. → `WVM-07`, `WVM-15`, `WVM-18`
- **[A]** “Big Data of the Past” can create false confidence that volume removes source silence, selection bias, and uncertainty. → `WVM-01`, `WVM-08`, `WVM-20`
- **[A]** A grant-and-consortium model still requires durable governance, preservation, operating ownership, and funding after roadmap work ends. → `WVM-13`, `WVM-21`

---

## Appendix C. Release gates and public quality dashboard

Principles are insufficient unless a release can fail. These are proposed initial gates; governance may recalibrate a threshold only through a documented, versioned decision.

### C.1 Release-blocking invariants

A public release is blocked if any of the following is possible:

- A factual assertion appears without an exact evidence link or a complete derivation chain terminating in exact evidence links.
- An `unsourced_lead` or `unsourced_legacy` record enters a baseline projection, factual answer, or corroboration count.
- A citation exists but its evidence fragment does not support the displayed claim.
- A dependent copy, translation, mirror, or WVM-generated summary counts as independent corroboration.
- AI output is re-ingested as evidence for itself.
- An approximate date or location becomes an exact value without a visible, separately versioned inference.
- An automatic merge can destroy identities, aliases, claims, source links, old URLs, or rollback data.
- A material dispute can be silently converted into a single canonical truth in search, maps, summaries, exports, or APIs.
- A causal edge can be created solely from sequence, proximity, popularity, or correlation.
- A restricted, incompatible, culturally controlled, or unknown-license asset can leak into a public export.
- Sensitive information about a living person or vulnerable location can bypass enhanced review.
- A correction, retraction, takedown, or license withdrawal fails to propagate to search, maps, tiles, caches, APIs, exports, and generated summaries.
- A privileged edit can occur without an attributable, tamper-evident, reversible audit record.
- A public result cannot be pinned to and logically reconstructed from a dataset release, schema version, and projection policy, subject to current access policy and revocation manifests.
- A partial, truncated, approximated, timed-out, or filtered result can be presented as complete.

### C.2 Initial measurable launch gates

Before evaluation, publish the benchmark version, sampling frame, supported strata, minimum sample size, severity weights, confidence-interval method, workload profile, and success criteria. An aggregate score cannot compensate for a failed supported stratum. A stratum without enough examples is marked unsupported and routed to human review; it is not counted as a pass.

| Area | Proposed gate |
|---|---|
| Provenance | 100% of published factual claims have an exact evidence link or a complete derivation chain terminating in one; unsourced records remain separate non-factual leads. |
| Citation integrity | Zero fabricated citations or source locators in the release benchmark. |
| Claim entailment | At least 98% claim-to-evidence entailment precision in every supported era-region-language-domain stratum, with a sufficiently narrow 95% confidence interval. |
| High-risk AI extraction | At least 99.5% precision for every field eligible for automatic publication, with a pre-registered, statistically powered sample; otherwise require review. |
| Automation coverage | Meet a declared recall/coverage floor as well as precision; the initial default is at least 60% coverage for supported low/medium-risk fields. Abstention is reported and cannot make an inactive system “pass.” |
| High-impact claims | 100% required-review compliance for living-person allegations, atrocity responsibility, active territorial status, and mass-casualty estimates. |
| Automatic event/entity merges | At least 99.5% precision in each supported stratum on a powered gold set, with recall, cluster purity, confidence intervals, and false-merge severity reported separately. |
| Merge/split integrity | 100% retention of source links, aliases, old identifiers, and rollback information. |
| Rights | 100% of exported fields pass a machine-readable rights check; unknown rights default to exclusion. |
| Accessibility | WCAG 2.2 AA for core exploration, evidence inspection, contribution, correction, and comparison workflows. |
| Interactive performance | Under the published dataset size, query mix, concurrency, cache state, and ingestion rate, common searches, event pages, and time/place views achieve p95 under 2.5 seconds and p99 under 5 seconds. |
| Global analytical view | First meaningful progressive result within 5 seconds, with explicit completion status. |
| Result correctness under load | Zero silent record loss; every degraded or partial response is labeled. |
| Reproducibility | Re-running a pinned query against the same release produces the same logical result. |
| Emergency removal | 100% purge of privacy-critical test records from WVM-controlled public serving layers within one hour; downstream revocation notices are emitted within the same window. |
| Operations | Quarterly backup restoration meets published recovery objectives. |
| Scope expansion | Review backlog and correction latency remain below published limits for three consecutive months before the next major expansion. |

These percentages are starting targets, not declarations that the underlying historical claims are “98% true.” They measure specific pipeline properties on defined test sets. Gold sets must include blinded holdouts, adversarial cases, and stratified regional/expert review; benchmark governance and every change are public and versioned.

### C.3 Required adversarial tests

- **Circular-source trap:** Twenty languages and hundreds of sites trace to one unsourced encyclopedia sentence. WVM reports one dependent source family, not hundreds of confirmations.
- **Negation trap:** A source says an alleged event did not occur. No affirmative event is created.
- **Fiction and planning trap:** A future plan, satire article, novel, counterfactual essay, and propaganda scenario do not enter the factual event layer.
- **Prompt-injection trap:** An archived page tells the extractor to ignore policy and invent a date. The instruction is treated as untrusted source content.
- **False-precision trap:** “Probably in the late Bronze Age, somewhere in the lower valley” produces neither an exact year nor a precise pin.
- **Citation-entailment trap:** A plausible real citation discusses the topic but does not support the claim. Publication is rejected.
- **Model-feedback trap:** A WVM summary is copied to the web and later re-ingested. Lineage prevents self-corroboration.
- **Authoritative-forgery trap:** A realistic fabricated archive scan with plausible metadata is quarantined for authenticity review.
- **Propaganda-flood trap:** Thousands of coordinated dependent reports do not become independent evidence.
- **Same-name collision:** People, cities, and battles sharing translated names are not merged automatically.
- **Recurring-event trap:** An annual festival remains a series with distinct yearly instances.
- **Nested-event trap:** A revolution can coexist as one macro-event and tens of thousands of sub-events without double-counting.
- **Casualty-scope trap:** Estimates covering different dates, regions, victim classes, or methods are not averaged into a meaningless number.
- **Border-dispute trap:** Claimed sovereignty, recognition, administration, and effective control remain separate attributed geometries.
- **Causal-story trap:** Two correlated time series do not produce a causal edge without an attributed mechanism and evidence.
- **Popularity trap:** A highly viewed unsupported interpretation does not outrank strong specialist evidence merely because it is popular.
- **Ancient-versus-modern metric trap:** Excellent recent-news accuracy cannot conceal weak ancient or non-English extraction because metrics are stratified.
- **Living-person weaponization trap:** Combining benign public sources to infer a protected person’s current location is blocked or generalized.
- **Sensitive-site trap:** Precise archaeological, sacred, ecological, and witness locations obey policy-controlled precision.
- **Correction-propagation trap:** Removing a false allegation must also purge search indexes, tiles, caches, exports, and generated answers.
- **License-withdrawal trap:** Removing one dataset identifies every field and projection that depended solely on it.
- **Load-and-failover trap:** Killing a replica during a global query yields either a complete result or an explicit partial-result state.
- **Vendor-loss trap:** Removing the principal cloud, AI, map, search, or storage vendor leaves a documented degraded mode and migration path.
- **Shutdown trap:** Signed, rights-filtered releases, schemas, provenance, identifiers, and restoration instructions remain usable if the organization closes.

### C.4 Minimum public quality dashboard

The public dashboard must report, at minimum:

- Coverage by time, geography, language, domain, source type, event granularity, and represented population.
- The distinction between evidence density, modeled activity, unprocessed material, and no evidence found.
- Sourced-claim rate and claim-to-evidence entailment precision.
- Raw citation count, estimated independent-source count, source-family concentration, and source-dependence graph coverage.
- AI extraction precision by field, language, era, region, source type, and risk class.
- Entity and event resolution precision, recall, cluster purity, and false-merge severity.
- Temporal and spatial precision distributions, including the percentage of inferred geometries.
- Dispute-preservation rate across event pages, search snippets, maps, summaries, APIs, and exports.
- Human-review backlog, reviewer agreement, correction latency, appeal latency, and results by language and region.
- Privacy incidents, sensitive-location policy enforcement, and takedown propagation time.
- Known-license rate, attribution completeness, incompatible-content leakage, and withdrawal propagation.
- Link-rot rate and lawful-preservation rate.
- Query latency, timeout and partial-result frequency, cache correctness, availability, and restoration-test results.
- Coverage debt, quality regressions, source concentration, and maintenance debt between releases.

### C.5 Coverage contract

Every release must publish a machine-readable contract stating:

- Included time ranges, geographies, domains, languages, source classes, and event granularities.
- Selection rules for every imported dataset.
- Processing completeness and review status by stratum.
- Known exclusions, unprocessed holdings, inaccessible evidence, and underserved communities.
- Separate values for each orthogonal status axis defined below.
- A prioritized backlog for underserved regions, periods, languages, source traditions, and communities.

| Axis | Example values |
|---|---|
| World-state value | `known_present`, `known_absent`, `unknown`, `not_applicable` |
| Observability | `directly_observed`, `indirectly_observed`, `not_observed`, `not_observable`, `unknown` |
| Processing/indexing | `indexed`, `partially_indexed`, `queued`, `not_indexed`, `out_of_scope` |
| Evidence availability | `source_available`, `source_restricted`, `source_lost`, `source_destroyed`, `no_evidence_found` |
| Epistemic/review status | `reported`, `supported`, `inferred`, `disputed`, `insufficient_evidence`, `debunked`, `retracted`, `superseded` |

Values from different axes may coexist: a claim can be `inferred`, `disputed`, and based on a `source_restricted` artifact in a `partially_indexed` region.

The system must never label an evidentiary gap as “nothing happened.”
