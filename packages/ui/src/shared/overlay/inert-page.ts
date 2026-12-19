/*
 * The page behind an overlay that covers it (Modal, DiscardConfirmation): the
 * attribute inert on it, so a screen reader skips it and no click or focus
 * reaches it. aria-modal="true" alone is not enough: some pairs of a screen
 * reader and a browser still read the page behind it.
 */

/** One open overlay that covers the page. */
type ModalLayer = {
  /** The child of <body> that holds the panel: the portal of the overlay. */
  layer: Element;
  /** The other children of <body> when the overlay opened. */
  behind: Element[];
};

/** The open overlays that cover the page, from the oldest to the newest. One list for the whole page. */
const modalLayers: ModalLayer[] = [];

/** The elements that the library made inert. An element that the app made inert is never in it. */
const madeInert = new Set<Element>();

/** The child of <body> that holds this element. */
function layerOf(element: HTMLElement): Element {
  let layer: HTMLElement = element;
  while (layer.parentElement !== null && layer.parentElement !== document.body) {
    layer = layer.parentElement;
  }
  return layer;
}

/**
 * Only what was behind the newest overlay is inert. So the order in which the
 * overlays close does not matter, and an element added to <body> after the
 * newest overlay opened stays usable: for example the menu of an ActionMenu
 * that is opened from inside it.
 */
function update(): void {
  const newest = modalLayers.at(-1);
  const wanted = new Set(newest?.behind.filter((element) => element !== newest.layer) ?? []);
  for (const element of madeInert) {
    if (!wanted.has(element)) {
      element.removeAttribute("inert");
      madeInert.delete(element);
    }
  }
  for (const element of wanted) {
    if (!madeInert.has(element) && !element.hasAttribute("inert")) {
      element.setAttribute("inert", "");
      madeInert.add(element);
    }
  }
}

/**
 * Makes the page behind this panel inert while it is the newest overlay that
 * covers the page. Returns the function to call when the overlay closes.
 */
export function makePageInert(panel: HTMLElement): () => void {
  const layer = layerOf(panel);
  const entry: ModalLayer = {
    layer,
    behind: Array.from(document.body.children).filter(
      (child) => child !== layer && child instanceof HTMLElement,
    ),
  };
  modalLayers.push(entry);
  update();
  return () => {
    modalLayers.splice(modalLayers.indexOf(entry), 1);
    update();
  };
}
