/*
 * Compiled from OUTSIDE the workspace, against an npm install of the packed tarball.
 * That is the whole point: the `@qti-components/*` packages are devDependencies of
 * @citolab/qti-components, so a real consumer never receives them, and any declaration
 * that imports one is unresolvable there while resolving fine in the monorepo.
 *
 * Keep this exercising the PUBLIC surface a consumer actually touches, not obscure corners.
 */
import { QtiChoiceInteractionCorrection } from '@citolab/qti-components/corrections';
import { QtiChoiceInteraction, QtiHotspotInteraction } from '@citolab/qti-components';
import type { PublicEventMap, PublicItemEventMap } from '@citolab/qti-components';
import type { QtiTest, TestContainer } from '@citolab/qti-components/qti-test';
import type { LitElement } from 'lit';

// Registering a correction subclass under the standard tag is the documented way to opt in.
customElements.define('qti-choice-interaction', QtiChoiceInteractionCorrection);
const plain: CustomElementConstructor = QtiChoiceInteraction;

// Interactions must satisfy the standard Lit mixin constraint.
type Constructor<T = object> = new (...args: never[]) => T;
declare function SomeMixin<T extends Constructor<LitElement>>(Base: T): T;
SomeMixin(QtiHotspotInteraction);

// A URL-bearing attribute has to accept `null` — React drops the attribute for it.
declare const maybeUrl: string | null;
const container: Partial<TestContainer> = { testURL: maybeUrl };

// The element type must carry what its mixins add.
declare const test: QtiTest;
const cb = test.postLoadTransformCallback;

// Every public event is in its map and typed on `addEventListener`, also the three whose detail is an
// element (#600): those were added by the element's own module, a path the bundled types lose.
type Detail<E> = E extends CustomEvent<infer D> ? D : never;
declare const loaded: Detail<PublicEventMap['qc-test-loaded']>;
declare const rendered: Detail<PublicItemEventMap['qc-item-rendered']>;
declare const stimulus: Detail<PublicItemEventMap['qc-item-stimulus-place']>;
const titles: (string | null)[] = [loaded.title, rendered.title];
const updateStimulus: (target: Element) => unknown = target => stimulus.element.updateStimulusRef(target);
test.addEventListener('qc-test-loaded', event => event.detail.title.trim());
test.addEventListener('qc-item-rendered', event => event.detail.identifier.trim());
test.addEventListener('qc-item-stimulus-place', event => event.detail.element.updateStimulusRef(test));
test.addEventListener('qc-test-transform', ({ detail }) =>
  detail.waitUntil(Promise.resolve(detail.transformer.fn(xml => xml.documentElement.setAttribute('title', 'A test'))))
);
test.addEventListener('qc-item-transform', ({ detail }) =>
  detail.transformer.fn(xml => xml.documentElement.setAttribute('title', detail.itemRef.identifier ?? ''))
);
declare const itemTransform: Detail<PublicEventMap['qc-item-transform']>;
// `any` would pass everything above.
type IsAny<T> = 0 extends 1 & T ? true : false;
const typed: [
  IsAny<typeof loaded>,
  IsAny<typeof rendered>,
  IsAny<typeof stimulus>,
  IsAny<typeof itemTransform.transformer>,
  IsAny<typeof itemTransform.itemRef>
] = [false, false, false, false, false];

void titles;
void updateStimulus;
void typed;
void plain;
void container;
void cb;
