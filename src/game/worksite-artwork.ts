import type { BuildingKind } from "../micro/world";

export const worksiteAtlas = "worksites";
export const worksiteFrames: Partial<Record<BuildingKind, number>> = {
  mill: 0,
  greenhouse: 1,
  market: 2,
  hall: 3,
  coop: 4,
  dairy: 5,
  sheepfold: 6,
  beehive: 7,
};
export const councilOfficeFrame = 8;

// Rectangles and projected foundation bounds measured after atlas isolation.
// The bounds use native pixels along the two isometric grid axes.
export const worksiteGeometry = [
  [42, 24, 331, 382, 312, 642, 679, 1018],
  [435, 35, 376, 373, 252, 627, 660, 1024],
  [858, 60, 385, 341, 189, 578, 605, 969],
  [16, 435, 382, 378, 253, 638, 642, 1038],
  [435, 493, 370, 290, 131, 505, 487, 866],
  [844, 444, 412, 351, 200, 594, 588, 1007],
  [17, 870, 378, 331, 194, 570, 574, 974],
  [434, 895, 375, 293, 214, 494, 526, 841],
  [873, 832, 361, 366, 263, 627, 666, 1065],
] as const;

export const winterWorksiteAtlas = "worksites-winter";
export const winterWorksiteGeometry = [
  [34, 21, 343, 389, 313, 658, 694, 1047],
  [431, 32, 382, 380, 260, 642, 674, 1042],
  [857, 56, 390, 349, 198, 592, 630, 987],
  [15, 434, 389, 382, 256, 645, 650, 1064],
  [431, 488, 382, 301, 140, 514, 499, 896],
  [844, 441, 417, 352, 180, 593, 604, 1026],
  [16, 868, 383, 336, 199, 578, 594, 988],
  [433, 889, 378, 305, 233, 518, 550, 879],
  [871, 833, 369, 373, 268, 636, 682, 1076],
] as const;

export const worksiteAtlases = {
  [worksiteAtlas]: worksiteGeometry,
  [winterWorksiteAtlas]: winterWorksiteGeometry,
};
