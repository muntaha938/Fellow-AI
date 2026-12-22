const clamp = (value, min, max, fallback) => {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, n));
};

export const DEFAULT_BANNER_CROP = Object.freeze({ x: 50, y: 50, zoom: 1 });
export const normalizeBannerCrop = crop => ({
  x: clamp(crop?.x, 0, 100, 50),
  y: clamp(crop?.y, 0, 100, 50),
  zoom: clamp(crop?.zoom, 1, 3, 1)
});

// Both the editor and the published banner use this exact framing.
export const bannerCropStyle = crop => {
  const { x, y, zoom } = normalizeBannerCrop(crop);
  const position = x + '% ' + y + '%';
  return {
    objectFit: 'cover',
    objectPosition: position,
    transformOrigin: position,
    transform: 'scale(' + zoom + ')'
  };
};

// Compute the actual image travel at the selected cover zoom. Dragging the
// image maps to a normalized position so the crop works at other screen sizes.
export const cropOverflow = (width, height, imageWidth, imageHeight, zoom) => {
  if (![width,height,imageWidth,imageHeight].every(n=>Number.isFinite(n)&&n>0)) return {x:0,y:0};
  const scale=Math.max(width/imageWidth,height/imageHeight)*normalizeBannerCrop({zoom}).zoom;
  return {x:Math.max(0,imageWidth*scale-width),y:Math.max(0,imageHeight*scale-height)};
};
export const dragBannerCrop = (start, deltaX, deltaY, overflow) => {
  const crop=normalizeBannerCrop(start);
  return normalizeBannerCrop({
    ...crop,
    x:overflow.x>0.01 ? crop.x-deltaX/overflow.x*100 : crop.x,
    y:overflow.y>0.01 ? crop.y-deltaY/overflow.y*100 : crop.y
  });
};
