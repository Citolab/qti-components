---
'@qti-components/delivery': minor
'@qti-components/test': minor
'@citolab/qti-components': minor
---

`qtiTest.assessmentResult()` reports the candidate's results as QTI 3 Results Reporting: the test outcomes as `testResult`, and an `itemResult` per item in the order the candidate meets them, with its responses, template values and outcomes and a `sessionStatus` from its lifecycle (`initial`, `pendingSubmission`, `pendingResponseProcessing`, `final`). The object uses the Results Reporting XSD's names, which the IMS CAT 1.0 JSON binding shares, so it goes to a CAT engine's `submitResults` as it is; `assessmentResultXml(result)` writes the XML document (namespace `imsqti_result_v3p0`). `@qti-components/delivery` adds the pure `itemResult`, `itemSessionStatus` and `assessmentResultXml` it is built on. The Results Reporting types (`AssessmentResult`, `ItemResult`, `TestResult` and the variable and value types) and `assessmentResultXml` are public, as `assessmentResult()` returns them; the rest of `@qti-components/delivery` stays `@beta`. Roadmap 4, A1.
