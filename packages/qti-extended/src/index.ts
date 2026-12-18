/**
 * Test plugins beyond the QTI specification, for a candidate's toolbar: bookmark, text-to-speech,
 * zoom and a character sheet. Each is a set of elements placed inside `<test-navigation>` that
 * reads `computedContext` and sends the public requests; the test does not know them.
 *
 * Importing this entry registers the plugins and nothing else: the test, items and interactions
 * come from `@citolab/qti-components` (or `/corrections`), which this package never registers
 * itself, so the two entries load in any order.
 */
import './register.js';

export {
  TestBookmark,
  TestCharacterSheet,
  TestFeatureSupportCheck,
  TestItemLink,
  TestItemToSpeech,
  TestLock,
  TestPrintContext,
  TestPrintState,
  TestPrintVariables,
  TestScoringButtons,
  TestScoringFeedback,
  TestSectionLink,
  TestStamp,
  TestTimeUp,
  TestTimer,
  TestTtsNext,
  TestTtsPause,
  TestTtsPick,
  TestTtsPlay,
  TestTtsPrev,
  TestTtsResume,
  TestTtsStop,
  TestView,
  TestViewToggle,
  TestZoomIn,
  TestZoomOut,
  TestZoomReset
} from './elements.js';
export type {
  FeatureLevel,
  FeatureResult,
  StampContext,
  StampItem,
  StampSection,
  SupportStatus,
  TimerScope
} from './elements.js';
// The base classes of the zoom and text-to-speech buttons: public as types, not for subclassing.
export type { TestZoomControl } from './test-zoom/test-zoom.js';
export type { TtsButtonBase } from './tts/test-item-to-speech.js';
