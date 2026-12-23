/** The sizes of the tile. The first one is the default. "md" fills the width of its column. "sm" is 64 by 72 pixels. */
export const photoTileSizes = ["md", "sm"] as const;
export type PhotoTileSize = (typeof photoTileSizes)[number];

/** What happens to the photo. The first one is the default. */
export const photoTileStatuses = ["ready", "sending", "failed"] as const;
export type PhotoTileStatus = (typeof photoTileStatuses)[number];

/** The shape of a tile that fills its column: 5 wide to 6 high. PhotoTile and AddPhotoTile share it, so they line up in a grid. */
export const tileShapeClass = "aspect-[5/6] w-full rounded-md";
