/**
 * Shared tests in `public/assets/qti-test-package/`, used by the branch rule and pre-condition
 * stories. Every one starts with the choice item "Unattended Luggage" (`ITM-choice`) and its rules
 * read `ITM-choice.SCORE`; the other items are "Richard III (Take 3)" (`ITM-text_entry`) and
 * "Writing a Postcard" (`ITM-extended_text`).
 *
 * - `ITEM_BRANCH_RULE_TEST`, `ITEM_PRE_CONDITION_TEST`: one linear part; the rule is on an item-ref.
 * - `SECTIONS_TEST`: one linear part, three sections. Section 1 branches to section 3 after a right
 *   answer; section 2's pre-condition needs a right answer.
 * - `PART_PRE_CONDITION_TEST`: a nonlinear part of two items, then a part shown only after a wrong
 *   answer, then a last part.
 * - `PART_BRANCH_RULE_TEST`: a nonlinear part that branches to the third part after a right answer.
 */
export const ITEM_BRANCH_RULE_TEST = '/assets/qti-test-package/assessment-linear-branch-rule.xml';
export const ITEM_PRE_CONDITION_TEST = '/assets/qti-test-package/assessment-linear-precondition.xml';
export const SECTIONS_TEST = '/assets/qti-test-package/assessment-sequencing-sections.xml';
export const PART_PRE_CONDITION_TEST = '/assets/qti-test-package/assessment-sequencing-part-precondition.xml';
export const PART_BRANCH_RULE_TEST = '/assets/qti-test-package/assessment-sequencing-part-branch-rule.xml';
