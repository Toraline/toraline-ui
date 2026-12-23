/** The space around an item, in pixels, so its focus ring is not cut. The lists that use this have a padding of the same size. */
const itemSpace = 4;

/** Scrolls the list, and not the page, until the item is inside it. An item that is already inside moves nothing. */
export function scrollIntoList(list: HTMLElement, item: HTMLElement) {
  const listBox = list.getBoundingClientRect();
  const itemBox = item.getBoundingClientRect();
  if (itemBox.left - itemSpace < listBox.left) {
    list.scrollLeft -= listBox.left - (itemBox.left - itemSpace);
  } else if (itemBox.right + itemSpace > listBox.right) {
    list.scrollLeft += itemBox.right + itemSpace - listBox.right;
  }
  if (itemBox.top - itemSpace < listBox.top) {
    list.scrollTop -= listBox.top - (itemBox.top - itemSpace);
  } else if (itemBox.bottom + itemSpace > listBox.bottom) {
    list.scrollTop += itemBox.bottom + itemSpace - listBox.bottom;
  }
}
