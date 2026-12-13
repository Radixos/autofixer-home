/** Bundled part photos by the key the data uses. `require` must be static, so the list lives here; Metro turns each into an asset id (a number). */
export const partPhotos: Record<string, number> = {
  'brake-pads': require('../../assets/brake-pads.jpg'),
};
