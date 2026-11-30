import {
  councilOfficeFrame,
  worksiteAtlas,
  worksiteFrames,
  worksiteGeometry,
  worksiteAtlases,
  winterWorksiteAtlas,
  winterWorksiteGeometry,
} from "./worksite-artwork";
import { prepareSeizedArtwork, drawSeizedLand } from "./seized-artwork";
import { drawHarvestCue } from "./harvest-artwork";
import { gridFrames } from "./atlas-isolation";
import { IsolatedImageFile } from "./isolated-image-file";
import {
  hiveAnchor,
  hiveBounds,
  wildHiveTexture,
  woodenHiveTexture,
} from "./hive-artwork";

import { prepareDebrisArtwork, drawDebris } from "./debris-artwork";
import { createBuildingShadow } from "./building-shadow";
import {
  animalArtwork,
  animalFrame,
  penFrameRects,
  livestockFrames,
  withinAnimalFront,
} from "./animal-layout";
import { drawAnimalPen } from "./animal-artwork";
import {
  buildingArtwork,
  hitsBuildingArtwork,
  distinctStructures,
  distinctServices,
  distinctBuildingRects,
  distinctBuildingRect,
} from "./building-artwork";
import {
  treeFrames,
  productFrames,
  treeProductPositions,
  treeScales,
  treeWidthRatio,
  treeFrame,
  treeStage,
} from "./tree-sprites";
import {
  cropFrames,
  seasonalCropFrames,
  cropArtwork,
  colorGoldenTomato,
  cropCondition,
} from "./crop-sprites";
import {
  project,
  footprint as renderFootprint,
  TILE_WIDTH,
  WORLD_TOP,
} from "./layout";

import Phaser from "phaser";
import {
  drawBoundary,
  updateBoundaryWalkers,
  type BoundaryWalker,
} from "./boundary";
import { prepareLaneArtwork } from "./lane-artwork";
import { borderDetailRect } from "./border-artwork";
import {
  GroundLayer,
  groundTint,
  groundFrame,
  prepareGround,
  groundTileTint,
  takenCell,
} from "./terrain";
import { Farmer, farmerFrames, femaleFarmerFrames } from "./farmer";
import { farmerDepth, type BuildingOccluder } from "./farmer-depth";
import { farmerTaskForAction } from "./farmer-task";
import type { FarmAction } from "../micro/rules";
import type { MacroState } from "../macro/state";
import { initialMicroState, type MicroState } from "../micro/state";
import {
  buildings,
  structureSize,
  serviceLocations,
  serviceOptions,
  isTree,
  isAnimal,
  cellKey,
  WORLD_SIZE,
  type Cell,
} from "../micro/world";
// Leave enough camera headroom to reach the top-corner hive below the phone HUD.
export const WORLD_WIDTH = WORLD_SIZE * 64 + 512,
  WORLD_HEIGHT = WORLD_SIZE * 32 + WORLD_TOP + 352;
// Preserve the shared logical projection; the scrollable view scales tiles to 64px.
const renderScale = 64 / TILE_WIDTH;
const tentWidth = 160;
const tentHeight = tentWidth * (2 / 3);
export const TENT_CENTER_OFFSET = tentHeight / 2 - 48;
export const tentBounds = (cell: Cell) => {
  const anchor = projectCell(cell);
  return {
    x: anchor.x - tentWidth / 2,
    y: anchor.y + 48 - tentHeight,
    width: tentWidth,
    height: tentHeight,
  };
};
const worldPoint = (p: { x: number; y: number }) => ({
  x: WORLD_WIDTH / 2 + p.x * renderScale,
  y: WORLD_TOP + p.y * renderScale,
});
export const projectCell = ({ row, col }: Cell) =>
  worldPoint(project(col, row));
export type PlotTarget = Cell & {
  x: number;
  y: number;
  width: number;
  height: number;
};
// Sealed buildings stand faded and grey.
const sealedLook = { alpha: 0.6, tint: 0x9a9a9a };
const palette = {
  spring: { grass: 0x7ea75a, light: 0xa5c66d, shade: 0x648b46, soil: 0x9c663d },
  summer: { grass: 0x7b9e45, light: 0xb0c66b, shade: 0x587c3b, soil: 0x996139 },
  fall: { grass: 0xad9a55, light: 0xd0b971, shade: 0x8b8248, soil: 0x8e5b37 },
  winter: { grass: 0xc6d9cd, light: 0xe7eee0, shade: 0xa4bfb5, soil: 0x8d8070 },
};
export class FarmScene extends Phaser.Scene {
  private farmer?: Farmer;
  private buildingOccluders: BuildingOccluder[] = [];
  private ground?: Phaser.GameObjects.Graphics;
  private groundArt?: GroundLayer;
  private scenery?: Phaser.GameObjects.Container;
  private boundaryWalkers: BoundaryWalker[] = [];
  private treeViews = new Map<number, Phaser.GameObjects.Container>();
  private harvestEffects?: Phaser.GameObjects.Container;
  private entityViews = new Map<string, Phaser.GameObjects.GameObject[]>();
  private fadingViews = new Set<Phaser.GameObjects.GameObject>();
  private farm = initialMicroState();
  private season: MacroState["season"] = "spring";
  private policy: MacroState["farmPolicy"];
  private view = { x: 0, y: 0, width: 800, height: 600, zoom: 1 };
  private drawnView?: typeof this.view;
  private sortedFarmerDepth?: number;
  private layoutTargets?: PlotTarget[];
  setViewport(x: number, y: number, width: number, height: number, zoom = 1) {
    this.view = { x, y, width, height, zoom };
    if (this.ground) {
      this.cameras.main.setScroll(x, y).setZoom(zoom);
      const cached = this.drawnView;
      if (
        !cached ||
        cached.zoom !== zoom ||
        x < cached.x ||
        y < cached.y ||
        x + width / zoom > cached.x + cached.width / zoom ||
        y + height / zoom > cached.y + cached.height / zoom
      )
        this.draw(false);
    }
  }
  private get worksiteAtlas() {
    return this.season === "winter" ? winterWorksiteAtlas : worksiteAtlas;
  }
  worksiteBounds(lot: Cell & { width: number; height: number }, frame: number) {
    const [, , width, height, minRow, minCol, maxRow, maxCol] =
      worksiteAtlases[this.worksiteAtlas][frame];
    // Keep the same scale in both atlases while allowing snow to widen the base.
    const scale = Math.min(
      ...[worksiteGeometry[frame], winterWorksiteGeometry[frame]].map(
        ([, , w, , r0, c0, r1, c1]) =>
          Math.min(
            ((lot.height - 0.2) * 64) / (r1 - r0),
            ((lot.width - 0.2) * 64) / (c1 - c0),
            ((lot.width + lot.height) * 29) / w,
          ),
      ),
    );
    const top = projectCell({
      row: lot.row + (lot.height - 1) / 2 - ((minRow + maxRow) * scale) / 128,
      col: lot.col + (lot.width - 1) / 2 - ((minCol + maxCol) * scale) / 128,
    });
    return { ...top, width: width * scale, height: height * scale };
  }
  hitsWorksite(
    point: { x: number; y: number },
    lot: Cell & { width: number; height: number },
    frame: number,
  ) {
    const art = this.worksiteBounds(lot, frame);
    const x = (point.x - art.x) / art.width;
    const y = (point.y - art.y) / art.height;
    if (
      x < 0 ||
      x >= 1 ||
      y < 0 ||
      y >= 1 ||
      !withinAnimalFront(point, projectCell(lot), lot.width, lot.height)
    )
      return false;
    const source = this.textures.getFrame(this.worksiteAtlas, frame);
    return (
      this.textures.getPixelAlpha(
        Math.floor(x * source.cutWidth),
        Math.floor(y * source.cutHeight),
        this.worksiteAtlas,
        frame,
      ) > 32
    );
  }
  private drawWorksite(
    lot: Cell & { width: number; height: number },
    frame: number,
    front: { x: number; y: number },
    sealed = false,
  ) {
    const art = this.worksiteBounds(lot, frame);
    this.drawSpriteShadow(
      art.x,
      art.y,
      art.width,
      art.height,
      this.worksiteAtlas,
      frame,
      0.96,
    );
    const sprite = this.add
      .image(art.x, art.y, this.worksiteAtlas, frame)
      .setOrigin(0)
      .setDisplaySize(art.width, art.height)
      .setDepth(front.y);
    if (frame !== councilOfficeFrame) sprite.setName("construction");
    if (this.season === "fall") sprite.setTint(0xffe2bc);
    if (this.season === "summer") sprite.setTint(0xfff2d8);
    this.scenery!.add(sprite);
    if (sealed) {
      sprite.setTint(sealedLook.tint).setAlpha(sealedLook.alpha);
      this.drawSeal(lot, art.width, front.y);
    }
    this.buildingOccluders.push({ ...art, size: art.width, front });
  }
  /** Crossed planks show the seal without relying on color. */
  private drawSeal(
    lot: Cell & { width: number; height: number },
    size: number,
    depth: number,
  ) {
    const center = projectCell(hiveAnchor(lot));
    const x = center.x,
      y = center.y - size * 0.2;
    const w = size * 0.2,
      h = size * 0.1;
    const planks = this.add.graphics().setDepth(depth + 1);
    for (const [width, color] of [
      [7, 0x493621],
      [4, 0x9b6a3c],
    ])
      planks
        .lineStyle(width, color)
        .lineBetween(x - w, y - h, x + w, y + h)
        .lineBetween(x - w, y + h, x + w, y - h);
    this.scenery!.add(planks);
  }
  hitsBuilding(
    point: { x: number; y: number },
    lot: Cell & { width: number; height: number },
    frame: number,
    working = false,
    distinctFrame?: number,
  ) {
    const selectedFrame = distinctFrame ?? frame;
    const distinct = distinctFrame !== undefined;
    if (!hitsBuildingArtwork(point, lot, selectedFrame, projectCell, distinct))
      return false;
    const atlas = distinct
      ? "distinct-buildings"
      : working
        ? "farm-states"
        : this.buildingAtlas;
    const source = this.textures.getFrame(atlas, selectedFrame);
    if (!source) return false;
    const art = buildingArtwork(lot, selectedFrame, distinct);
    const top = projectCell(art);
    // Transparent roof corners must not steal clicks from neighboring plots.
    return (
      this.textures.getPixelAlpha(
        Math.floor(((point.x - top.x) / art.size) * source.cutWidth),
        Math.floor(((point.y - top.y) / art.height) * source.cutHeight),
        atlas,
        selectedFrame,
      ) > 32
    );
  }
  hitsTree(point: { x: number; y: number }, id: number) {
    const view = this.treeViews.get(id);
    if (!view) return false;
    return view.list.some((sprite) => {
      if (!(sprite instanceof Phaser.GameObjects.Image)) return false;
      const source = sprite.frame;
      const x =
        (point.x - view.x - sprite.x) / sprite.displayWidth + sprite.originX;
      const y =
        (point.y - view.y - sprite.y) / sprite.displayHeight + sprite.originY;
      if (x < 0 || x >= 1 || y < 0 || y >= 1) return false;
      return (
        this.textures.getPixelAlpha(
          Math.floor(x * source.cutWidth),
          Math.floor(y * source.cutHeight),
          sprite.texture.key,
          source.name,
        ) > 32
      );
    });
  }
  hitsHive(
    point: { x: number; y: number },
    lot: Cell & { width: number; height: number },
    wild = true,
  ) {
    const art = hiveBounds(projectCell(hiveAnchor(lot)), wild);
    const x = (point.x - art.x) / art.width;
    const y = (point.y - art.y) / art.height;
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return false;
    const texture = wild
      ? wildHiveTexture(this.season)
      : woodenHiveTexture(this.season);
    const source = this.textures.getFrame(texture);
    return (
      this.textures.getPixelAlpha(
        Math.floor(x * source.cutWidth),
        Math.floor(y * source.cutHeight),
        texture,
      ) > 32
    );
  }
  private drawHive(
    lot: Cell & { width: number; height: number },
    wild: boolean,
    working = false,
    ready = false,
  ) {
    const point = projectCell(hiveAnchor(lot));
    const art = hiveBounds(point, wild);
    const texture = wild
      ? wildHiveTexture(this.season)
      : woodenHiveTexture(this.season);
    this.drawSpriteShadow(art.x, art.y, art.width, art.height, texture);
    this.scenery!.add(
      this.add
        .image(art.x, art.y, texture)
        .setOrigin(0)
        .setDisplaySize(art.width, art.height)
        .setDepth(art.bottom)
        .setAlpha(working ? 0.55 : 1),
    );
    this.buildingOccluders.push({
      x: art.x,
      y: art.y,
      size: art.width,
      height: art.height,
      front: { x: point.x, y: art.bottom },
    });
    if (working) this.drawConstruction(lot, art.bottom + 1, 48);
    if (ready)
      this.scenery!.add(
        drawHarvestCue(
          this,
          point.x + (wild ? 18 : 12),
          art.bottom - 12,
          wild ? "wild-hive" : "beehive",
        ).setDepth(art.bottom + 2),
      );
  }

  /** Timber posts, rails, and braces follow the lot's two visible faces. */
  private drawConstruction(
    lot: Cell & { width: number; height: number },
    depth: number,
    height = 40,
  ) {
    const scaffold = this.add
      .graphics()
      .setDepth(depth)
      .setName("construction");
    const base = renderFootprint({
      row: lot.row - 0.42,
      col: lot.col - 0.42,
      width: lot.width - 0.16,
      depth: lot.height - 0.16,
    }).map(worldPoint);
    const face = [base[1], base[2], base[3]];
    for (const [width, color] of [
      [5, 0x573a25],
      [2, 0xd6ad70],
    ]) {
      scaffold.lineStyle(width, color);
      for (let i = 0; i < 2; i++) {
        const a = face[i],
          b = face[i + 1];
        const sections = Math.max(
          1,
          Math.ceil((i ? lot.height : lot.width) / 2),
        );
        for (let n = 0; n <= sections; n++) {
          const x = a.x + ((b.x - a.x) * n) / sections;
          const y = a.y + ((b.y - a.y) * n) / sections;
          scaffold.lineBetween(x, y + 3, x, y - height);
        }
        for (const rail of [10, height - 4])
          scaffold.lineBetween(a.x, a.y - rail, b.x, b.y - rail);
        scaffold.lineBetween(a.x, a.y - height + 4, b.x, b.y - 10);
      }
    }
    this.scenery!.add(scaffold);
  }

  hitsTent(point: { x: number; y: number }, cell: Cell) {
    const art = tentBounds(cell);
    const x = (point.x - art.x) / art.width;
    const y = (point.y - art.y) / art.height;
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return false;
    const source = this.textures.getFrame("starter-tent");
    return (
      this.textures.getPixelAlpha(
        Math.floor(x * source.cutWidth),
        Math.floor(y * source.cutHeight),
        "starter-tent",
      ) > 32
    );
  }
  private drawBuildingShadow(
    art: {
      row: number;
      col: number;
      size: number;
      height?: number;
    },
    atlas: string,
    frame: string | number,
  ) {
    const top = projectCell(art);
    this.drawSpriteShadow(
      top.x,
      top.y,
      art.size,
      art.height ?? art.size,
      atlas,
      frame,
      0.9,
    );
  }
  private drawSpriteShadow(
    x: number,
    y: number,
    width: number,
    height: number,
    atlas: string,
    frame: string | number = "__BASE",
    contact = 1,
  ) {
    const key = `shadow-${atlas}-${frame}-${contact}`;
    if (!this.textures.exists(key)) {
      const source = this.textures.getFrame(atlas, frame);
      const canvas = createBuildingShadow(
        source.source.image as HTMLImageElement,
        {
          x: source.cutX,
          y: source.cutY,
          width: source.cutWidth,
          height: source.cutHeight,
        },
        contact,
      );
      this.textures.addCanvas(key, canvas);
    }
    this.scenery!.add(
      this.add
        .image(x, y, key)
        .setName(`shadow:${atlas}`)
        .setOrigin(0, 0)
        .setDisplaySize(width * 1.5, height * 1.25)
        .setAlpha(this.season === "winter" ? 0.24 : 0.2)
        .setDepth(-1),
    );
  }
  hitsAnimal(
    point: { x: number; y: number },
    lot: Cell & {
      kind: import("../micro/world").AnimalKind;
      width: number;
      height: number;
    },
  ) {
    const art = animalArtwork(lot),
      top = projectCell(art);
    if (!withinAnimalFront(point, projectCell(lot), lot.width, lot.height))
      return false;
    const px = ((point.x - top.x) / art.size) * 418,
      py = ((point.y - top.y) / art.height) * 314;
    if (px < 0 || px >= 418 || py < 0 || py >= 314) return false;
    return (
      this.textures.getPixelAlpha(
        Math.floor(px),
        Math.floor(py),
        "animal-buildings",
        animalFrame(lot.kind, this.season),
      ) > 32
    );
  }
  private get buildingAtlas() {
    return this.season === "fall" || this.season === "winter"
      ? `farm-${this.season}`
      : "farm-spring";
  }
  onLoadError?: () => void;
  onReady?: () => void;
  onProgress?: (value: number) => void;
  onLayout?: (targets: PlotTarget[]) => void;
  constructor() {
    super("farm");
  }
  preload() {
    this.load.on("loaderror", () => this.onLoadError?.());
    this.load.on("progress", (value: number) => this.onProgress?.(value));
    this.load.image("lane-source", "/art/lane-seasons.png");

    // Upload each cleaned atlas once, rather than uploading its original and
    // replacing that texture during create().
    for (const [key, file, columns, rows] of [
      ["farm-spring", "farm-atlas.png", 3, 2],
      ["farm-fall", "farm-atlas-fall.png", 3, 2],
      ["farm-winter", "farm-atlas-winter.png", 3, 2],
      ["farm-states", "farm-states.png", 3, 2],
      [worksiteAtlas, "worksites.png", 3, 3],
      [winterWorksiteAtlas, "worksites-winter.png", 3, 3],
      ["animal-buildings", "animal-buildings-seasons.png", 3, 4],
      ["woodland", "woodland-seasons.png", 2, 2],
      ["woodland-variation", "woodland-variation-seasons.png", 2, 2],
    ] as const)
      this.load.addFile(
        new IsolatedImageFile(this.load, key, `/art/${file}`, (width, height) =>
          gridFrames(width, height, columns, rows),
        ),
      );
    this.load.addFile(
      new IsolatedImageFile(
        this.load,
        "distinct-buildings",
        "/art/distinct-buildings.png",
        (width, height) =>
          distinctBuildingRects.map((_, i) =>
            distinctBuildingRect(i, width, height),
          ),
      ),
    );
    this.load.image("livestock", "/art/livestock-sprites.png");

    for (const season of ["spring", "summer", "fall", "winter"])
      this.load.image(
        wildHiveTexture(season),
        `/art/wild-beehive-${season}.png`,
      );
    this.load.image("beehive-winter", "/art/beehive-winter.png");
    this.load.image("beehive", "/art/beehive.png");
    this.load.image("harvest-basket", "/art/icons/harvest.png");

    this.load.image("debris-seasons", "/art/debris-seasons.png");
    this.load.image("starter-tent", "/art/starter-tent.png");
    this.load.image("seized-land", "/art/seized-land.png");
    this.load.image("ground-materials", "/art/ground-materials.png");
    this.load.image("border-details", "/art/border-details-seasons.png");
    this.load.image("tree-apple", "/art/apple-stages.png");
    this.load.image("tree-oak", "/art/oak-stages.png");
    this.load.image("tree-products", "/art/tree-products.png");
    this.load.image("seasonal-crops", "/art/seasonal-crops.png");
    this.load.image("crop-stages", "/art/crop-stages.png");
    this.load.image("hedgerow", "/art/hedgerow-seasons.png");
    this.load.image("farmer", "/art/farmer-sprites.png");
    for (const key of ["farmer", "farmer-female"])
      this.load.spritesheet(`${key}-walk`, `/art/${key}-walk.png`, {
        frameWidth: 128,
        frameHeight: 192,
      });
    for (const key of ["farmer", "farmer-female"])
      this.load.spritesheet(`${key}-rear-work`, `/art/${key}-rear-work.png`, {
        frameWidth: 240,
        frameHeight: 210,
      });
    this.load.image("farmer-female", "/art/farmer-female-sprites.png");
  }
  create() {
    prepareSeizedArtwork(this);
    prepareLaneArtwork(this);
    prepareDebrisArtwork(this);

    for (const [key, rects] of [
      ["animal-buildings", penFrameRects],
      ["livestock", livestockFrames],
    ] as const)
      for (const [i, [x, y, width, height]] of rects.entries())
        this.textures.get(key).add(i, 0, x, y, width, height);

    const details = this.textures.get("border-details");
    const detailSource = details.getSourceImage();
    for (let frame = 0; frame < 16; frame++) {
      const rect = borderDetailRect(
        frame,
        detailSource.width,
        detailSource.height,
      );
      details.add(frame, 0, rect.x, rect.y, rect.width, rect.height);
    }
    for (const kind of ["apple", "oak"] as const) {
      const texture = this.textures.get(`tree-${kind}`);
      for (const [index, [x, y, width, height]] of treeFrames[kind].entries())
        texture.add(index, 0, x, y, width, height);
      const [x, y, width, height] = productFrames[kind];
      this.textures.get("tree-products").add(kind, 0, x, y, width, height);
    }
    for (const key of ["farmer", "farmer-female"]) {
      const farmer = this.textures.get(key);
      const frames = key === "farmer" ? farmerFrames : femaleFarmerFrames;
      for (let row = 0; row < 8; row++)
        for (let col = 0; col < 6; col++)
          farmer.add(
            row * 6 + col,
            0,
            frames[row][col][0],
            frames[row][col][1],
            frames[row][col][2] - frames[row][col][0],
            frames[row][col][3] - frames[row][col][1],
          );
    }
    const distinct = this.textures.get("distinct-buildings");
    const source = distinct.getSourceImage();
    for (let i = 0; i < distinctBuildingRects.length; i++) {
      const frame = distinctBuildingRect(i, source.width, source.height);
      distinct.add(i, 0, frame.x, frame.y, frame.width, frame.height);
    }
    for (const [key, geometry] of Object.entries(worksiteAtlases)) {
      const texture = this.textures.get(key);
      for (const [frame, [x, y, width, height]] of geometry.entries())
        texture.add(frame, 0, x, y, width, height);
    }
    this.harvestEffects = this.add.container().setDepth(100000);

    const cropTexture = this.textures.get("crop-stages");
    for (const [index, frame] of cropFrames.entries()) {
      cropTexture.add(index, 0, frame.x, frame.y, frame.width, frame.height);
    }
    const seasonalCrops = this.textures.get("seasonal-crops");
    for (const [index, frame] of seasonalCropFrames.entries())
      seasonalCrops.add(index, 0, frame.x, frame.y, frame.width, frame.height);
    const tomatoFrames = [1, 4] as const;
    const cropSheet = seasonalCrops.getSourceImage() as HTMLImageElement;
    const goldenTomato = this.textures.createCanvas(
      "golden-tomato",
      Math.max(...tomatoFrames.map((index) => seasonalCropFrames[index].width)),
      tomatoFrames.reduce(
        (height, index) => height + seasonalCropFrames[index].height,
        0,
      ),
    );
    if (goldenTomato) {
      const context = goldenTomato.getContext();
      let top = 0;
      for (const index of tomatoFrames) {
        const { x, y, width, height } = seasonalCropFrames[index];
        context.drawImage(
          cropSheet,
          x,
          y,
          width,
          height,
          0,
          top,
          width,
          height,
        );
        goldenTomato.add(index, 0, 0, top, width, height);
        top += height;
      }
      const { width, height } = context.canvas;
      const image = context.getImageData(0, 0, width, height);
      colorGoldenTomato(image.data);
      context.putImageData(image, 0, 0);
      goldenTomato.refresh();
    }
    for (const key of [
      "farm-spring",
      "farm-fall",
      "farm-winter",
      "farm-states",
    ]) {
      const texture = this.textures.get(key),
        source = texture.getSourceImage();
      for (let i = 0; i < 6; i++)
        texture.add(
          i,
          0,
          ((i % 3) * source.width) / 3,
          (Math.floor(i / 3) * source.height) / 2,
          source.width / 3,
          source.height / 2,
        );
    }
    for (const key of ["woodland", "woodland-variation"]) {
      const forest = this.textures.get(key),
        source = forest.getSourceImage();
      for (let i = 0; i < 4; i++)
        forest.add(
          i,
          0,
          ((i % 2) * source.width) / 2,
          (Math.floor(i / 2) * source.height) / 2,
          source.width / 2,
          source.height / 2,
        );
    }
    // Explicit atlas rectangles keep complete wall ends and exclude row bleed.
    const hedges = this.textures.get("hedgerow");
    for (const [i, frame] of [
      { x: 0, y: 279, width: 627, height: 376 },
      { x: 627, y: 271, width: 627, height: 396 },
      { x: 0, y: 753, width: 627, height: 407 },
      // Overlapping wall segments can omit the left gutter containing autumn pixels.
      { x: 655, y: 771, width: 599, height: 393 },
    ].entries())
      hedges.add(i, 0, frame.x, frame.y, frame.width, frame.height);
    this.groundArt = new GroundLayer(this);
    this.ground = this.add.graphics();
    this.scenery = this.add.container();
    this.farmer = new Farmer(this);
    this.farmer.setWorld(this.farm, this.policy);
    this.draw();
    // Render textures lose their contents when a suspended GPU context returns.
    const restoreGround = () => this.draw(false);
    this.game.renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, restoreGround);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.renderer.off(
        Phaser.Renderer.Events.RESTORE_WEBGL,
        restoreGround,
      );
    });
    this.onReady?.();
  }
  update() {
    // Historical frame averaging can make walking surge after a slow render.
    this.farmer?.update(this.game.loop.rawDelta, projectCell);
    updateBoundaryWalkers(this.boundaryWalkers, this.time.now);
    if (this.farmer) {
      this.farmer.view.setDepth(
        farmerDepth(this.farmer.view, this.buildingOccluders),
      );
      if (import.meta.env.DEV)
        this.game.canvas.dataset.farmerDepth = String(this.farmer.view.depth);
    }
    const depth = this.farmer?.view.depth;
    // Roadside walkers also change depth while the farmer is standing still.
    if (this.boundaryWalkers.length || depth !== this.sortedFarmerDepth) {
      this.scenery?.sort("depth");
      this.sortedFarmerDepth = depth;
    }
    if (import.meta.env.DEV)
      this.game.canvas.dataset.sceneRemoving = JSON.stringify(
        [...this.fadingViews].map((object) => ({
          name: object.name,
          alpha: (object as Phaser.GameObjects.Image).alpha,
        })),
      );
  }
  private placementImages = new Map<string, string>();
  /** Export the same isolated artwork and world bounds used by the farm. */
  placementArtwork(kind: keyof typeof buildings, cell: Cell) {
    const lot = { ...cell, ...buildings[kind], kind };
    let texture: string, frame: number | undefined;
    let bounds: { x: number; y: number; width: number; height: number };
    const worksite = worksiteFrames[kind];
    if (worksite !== undefined) {
      texture = this.worksiteAtlas;
      frame = worksite;
      bounds = this.worksiteBounds(lot, frame);
    } else if (isTree(kind)) {
      texture = `tree-${kind}`;
      frame =
        (this.season === "winter" ? 2 : this.season === "fall" ? 1 : 0) * 3;
      const source = this.textures.getFrame(texture, frame);
      const point = projectCell(cell);
      const scale = treeScales[kind][0];
      const width = source.cutWidth * scale * treeWidthRatio;
      const height = source.cutHeight * scale;
      bounds = { x: point.x - width / 2, y: point.y - height, width, height };
    } else {
      const art = buildingArtwork(lot, lot.frame);
      texture = "farm-states";
      frame = lot.frame;
      bounds = { ...projectCell(art), width: art.size, height: art.height };
    }
    const key = `${texture}:${frame}`;
    if (!this.placementImages.has(key))
      this.placementImages.set(key, this.textures.getBase64(texture, frame));
    return { ...bounds, src: this.placementImages.get(key)! };
  }
  farmerFrontCell() {
    return this.farmer?.frontCell();
  }
  holdFarmerDirection(direction?: Cell) {
    this.farmer?.holdDirection(direction);
  }
  stepFarmer(direction: Cell) {
    return this.farmer?.step(direction) ?? false;
  }
  farmerPosition() {
    return this.farmer
      ? { x: this.farmer.view.x, y: this.farmer.view.y }
      : undefined;
  }
  travelTo(
    target: Cell,
    width = 1,
    height = 1,
    adjacent = false,
    preference: "rear" | "front" | "nearest" = "nearest",
    onArrival?: () => void,
    openFootprint = false,
  ) {
    return (
      this.farmer?.travel(
        target,
        width,
        height,
        adjacent,
        preference,
        onArrival,
        openFootprint,
      ) ?? false
    );
  }
  stopFarmer() {
    this.farmer?.stop();
  }
  resetFarmer() {
    this.farmer?.reset();
  }
  performAction(action: FarmAction, previous: MicroState) {
    const task = farmerTaskForAction(action, previous, this.farm, this.policy);
    if (task) this.farmer?.enqueue(task);
    if (action.type === "harvestTree") {
      const tree = previous.structures.find((s) => s.id === action.id);
      if (tree && isTree(tree.kind)) this.animateTreeHarvest(tree);
    }
  }
  private animateTreeHarvest(tree: MicroState["structures"][number]) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const view = this.treeViews.get(tree.id);
    const startX = view?.x ?? 0;
    if (view)
      this.tweens.add({
        targets: view,
        x: { from: startX - 2, to: startX + 2 },
        duration: 65,
        yoyo: true,
        repeat: 3,
        onComplete: () => view.setX(startX),
      });
    const { x, y } = projectCell(tree);
    const kind = tree.kind as "apple" | "oak";
    for (const [i, [dx, dy]] of treeProductPositions[kind].entries()) {
      const fruit = this.add
        .image(x + dx * treeWidthRatio, y + dy, "tree-products", kind)
        .setDisplaySize(kind === "apple" ? 11 : 9, 13);
      this.harvestEffects?.add(fruit);
      this.tweens.add({
        targets: fruit,
        x: x + dx * treeWidthRatio * 1.5,
        y: y + 8,
        angle: i % 2 ? 75 : -75,
        duration: 380,
        delay: i * 35,
        ease: "Quad.easeIn",
        onComplete: () => {
          this.tweens.add({
            targets: fruit,
            y: y - 12,
            alpha: 0,
            scaleX: fruit.scaleX * 0.5,
            scaleY: fruit.scaleY * 0.5,
            duration: 260,
            ease: "Quad.easeOut",
            onComplete: () => fruit.destroy(),
          });
        },
      });
    }
  }
  setState(
    state: MacroState & MicroState & { farmerVariant?: "male" | "female" },
  ) {
    if (this.farm === state) return;
    this.fadeRemovedEntities(state);
    this.farm = state;
    if (this.farmer) this.farmer.variant = state.farmerVariant ?? "male";
    this.farmer?.setWorld(state, state.farmPolicy);
    this.policy = state.farmPolicy;
    this.season = state.season;
    if (this.ground) this.draw();
  }
  private fadeRemovedEntities(
    state: MicroState & { farmPolicy?: MacroState["farmPolicy"] },
  ) {
    const remaining = new Set([
      ...(state.debris ?? []).map((item) => `debris:${cellKey(item)}`),
      ...state.structures.map((item) => `structure:${item.id}`),
      ...state.plotCells.map((cell) => `plot:${cellKey(cell)}`),
      ...serviceLocations(state, serviceOptions(state.farmPolicy)).map(
        (item) => `service:${item.id}:${item.tent}`,
      ),
    ]);
    for (const [key, objects] of this.entityViews) {
      if (remaining.has(key)) continue;
      for (const object of objects) {
        this.fadingViews.add(object);
        this.tweens.add({
          targets: object,
          alpha: 0,
          duration: 420,
          ease: "Sine.easeOut",
          onComplete: () => {
            this.fadingViews.delete(object);
            object.destroy();
          },
        });
      }
    }
  }
  private draw(publishLayout = true) {
    this.sortedFarmerDepth = undefined;
    if (import.meta.env.DEV) {
      const canvas = this.game.canvas;
      canvas.dataset.farmDraws = String(
        Number(canvas.dataset.farmDraws ?? 0) + 1,
      );
    }
    // Keep a screen-space gutter so touch scrolling usually moves only the camera.
    const padding = 256;
    const view = {
      ...this.view,
      x: this.view.x - padding / this.view.zoom,
      y: this.view.y - padding / this.view.zoom,
      width: this.view.width + padding * 2,
      height: this.view.height + padding * 2,
    };
    this.drawnView = view;
    const g = this.ground!,
      scenery = this.scenery!,
      p = palette[this.season];
    const visible = (x: number, y: number, padding = 200) =>
      x >= view.x - padding &&
      x <= view.x + view.width / view.zoom + padding &&
      y >= view.y - padding &&
      y <= view.y + view.height / view.zoom + padding;
    this.cameras.main
      .setOrigin(0, 0)
      .setZoom(this.view.zoom)
      .setScroll(this.view.x, this.view.y);
    g.clear();
    this.groundArt!.begin(this.season, view);
    if (this.farmer) scenery.remove(this.farmer.view);
    for (const tree of this.treeViews.values())
      if (!this.fadingViews.has(tree)) this.tweens.killTweensOf(tree);
    this.treeViews.clear();
    this.buildingOccluders = [];
    for (const object of this.fadingViews) scenery.remove(object);
    scenery.removeAll(true);
    scenery.add([...this.fadingViews]);
    this.entityViews.clear();
    const remember = (key: string, start: number) => {
      this.entityViews.set(key, scenery.list.slice(start));
    };
    if (this.farmer) scenery.add(this.farmer.view);
    this.cameras.main.setBackgroundColor(p.grass);
    const atlas = this.buildingAtlas;
    this.boundaryWalkers = drawBoundary(
      this,
      g,
      scenery,
      this.season,
      projectCell,
      view,
      this.groundArt!,
    );
    drawDebris(
      this,
      scenery,
      this.farm.debris ?? [],
      this.season,
      projectCell,
      this.policy,
      view,
    );
    for (const object of scenery.list) {
      if (this.fadingViews.has(object) || !object.name.startsWith("debris:"))
        continue;
      const views = this.entityViews.get(object.name) ?? [];
      views.push(object);
      this.entityViews.set(object.name, views);
    }
    const plotMap = new Map(this.farm.plotCells.map((c, i) => [cellKey(c), i]));
    this.layoutTargets ??= Array.from(
      { length: WORLD_SIZE * WORLD_SIZE },
      (_, i) => {
        const row = Math.floor(i / WORLD_SIZE),
          col = i % WORLD_SIZE;
        return {
          row,
          col,
          ...projectCell({ row, col }),
          width: 64,
          height: 32,
        };
      },
    ).sort((a, b) => a.row + a.col - b.row - b.col || a.row - b.row);
    const targets = publishLayout ? [...this.layoutTargets] : [];
    // Crisis marks drawn this frame, published below for development checks.
    const marks = { dry: 0, withered: 0, taken: 0, sealed: 0, council: "" };
    // Invert the isometric projection to visit only cells inside the cached view.
    const minSum = Math.max(0, Math.ceil((view.y - 40 - WORLD_TOP) / 16));
    const maxSum = Math.min(
      WORLD_SIZE * 2 - 2,
      Math.floor((view.y + view.height / view.zoom + 40 - WORLD_TOP) / 16),
    );
    for (let sum = minSum; sum <= maxSum; sum++) {
      const minRow = Math.max(
        0,
        sum - WORLD_SIZE + 1,
        Math.ceil(
          (sum -
            (view.x + view.width / view.zoom + 40 - WORLD_WIDTH / 2) / 32) /
            2,
        ),
      );
      const maxRow = Math.min(
        WORLD_SIZE - 1,
        sum,
        Math.floor((sum - (view.x - 40 - WORLD_WIDTH / 2) / 32) / 2),
      );
      for (let row = minRow; row <= maxRow; row++) {
        const col = sum - row;
        const { x, y } = projectCell({ row, col }),
          index = plotMap.get(cellKey({ row, col }));
        if (!visible(x, y, 40)) continue;
        this.groundArt!.tile(
          { row, col },
          { x, y },
          "grass",
          groundTint({ row, col }, this.policy),
        );
        if (takenCell({ row, col }, this.policy)) {
          marks.taken++;
          drawSeizedLand(this, scenery, { row, col }, { x, y }, this.season);
        }
        if (index === undefined) continue;
        const plotStart = scenery.length;
        // Keep soil as part of the plot's view so even empty fields can fade
        // into the grass immediately below them when deleted.
        if (!takenCell({ row, col }, this.policy))
          scenery.add(
            this.add
              .image(
                x,
                y,
                prepareGround(this, this.season),
                groundFrame({ row, col }, "soil"),
              )
              .setScale(0.5)
              .setDepth(-2)
              .setName(`soil:${cellKey({ row, col })}`)
              .setTint(
                groundTint({ row, col }, this.policy) ??
                  groundTileTint({ row, col }),
              ),
          );
        const plot = this.farm.plots[index];
        if (!plot) {
          remember(`plot:${cellKey({ row, col })}`, plotStart);
          continue;
        }
        const art = cropArtwork(plot.crop, plot.growth),
          look = cropCondition(plot);
        if (plot.withered) marks.withered++;
        else if (plot.dry) marks.dry++;
        for (const [offset, depth] of [
          [-14, -2],
          [0, -7],
          [14, 3],
        ]) {
          const image = this.add
            .image(x + offset, y + depth, art.texture, art.frame)
            .setOrigin(0.5, 0.95)
            .setScale(art.scale * look.scale)
            .setDepth(y + depth);
          if (look.tint !== undefined)
            image
              .setTint(look.tint)
              .setTint2(look.shade)
              .setTintMode(Phaser.TintModes.MULTIPLY_TWO);
          scenery.add(image);
        }
        remember(`plot:${cellKey({ row, col })}`, plotStart);
      }
    }
    // Phaser sorts by the depth below; equal depths retain placement order,
    // which the artwork hit test also uses.
    for (const s of this.farm.structures) {
      const entityStart = scenery.length;
      try {
        const item = { ...buildings[s.kind], ...structureSize(s) };
        const location = projectCell(s);
        if (!visible(location.x, location.y)) continue;
        // Sealed kinds give no benefits.
        const sealed = !!this.policy?.sealedBuildings?.includes(s.kind);
        if (sealed) marks.sealed++;
        const worksite = worksiteFrames[s.kind];
        if (s.pendingConstruction && worksite !== undefined) {
          const lot = { ...s, width: item.width, height: item.height };
          const front =
            s.kind === "beehive"
              ? {
                  x: projectCell(hiveAnchor(lot)).x,
                  y: hiveBounds(projectCell(hiveAnchor(lot))).bottom,
                }
              : projectCell({
                  row: s.row + item.height - 0.5,
                  col: s.col + item.width - 0.5,
                });
          this.drawWorksite(lot, worksite, front, sealed);
          continue;
        }
        if (s.kind === "beehive") {
          this.drawHive(
            { ...s, width: item.width, height: item.height },
            false,
            !!(
              s.pendingConstruction ||
              s.pendingUpgrade ||
              s.pendingDemolition
            ),
            !!s.product &&
              !s.pendingConstruction &&
              !s.pendingDemolition &&
              !sealed,
          );
          continue;
        }
        if (isAnimal(s.kind)) {
          const art = animalArtwork({
            ...s,
            kind: s.kind,
            width: item.width,
            height: item.height,
          });
          const top = projectCell(art),
            front = projectCell({
              row: s.row + item.height - 0.5,
              col: s.col + item.width - 0.5,
            });
          this.buildingOccluders.push({
            ...top,
            y: top.y,
            size: art.size,
            height: art.height,
            front,
          });
          this.drawBuildingShadow(
            art,
            "animal-buildings",
            animalFrame(s.kind, this.season),
          );
          scenery.add(
            drawAnimalPen(
              this,
              { ...s, kind: s.kind },
              this.season,
              top.x,
              top.y,
              art.size,
              art.height,
              front.y,
              !sealed,
            ),
          );
          if (s.pendingConstruction || s.pendingUpgrade || s.pendingDemolition)
            this.drawConstruction(
              { ...s, width: item.width, height: item.height },
              front.y + 1,
            );
          continue;
        }
        if (isTree(s.kind)) {
          const { x, y } = location;
          const kind = s.kind;
          const scale = treeScales[kind][treeStage(s)];
          const tree = this.add
            .container(x, y)
            .setDepth(y)
            .setAlpha(sealed ? sealedLook.alpha : 1);
          const crown = this.add
            .image(0, 0, `tree-${kind}`, treeFrame(s, this.season))
            .setOrigin(0.5, 1)
            .setScale(scale * treeWidthRatio, scale);
          if (sealed) crown.setTint(sealedLook.tint);
          this.drawSpriteShadow(
            x - crown.displayWidth / 2,
            y - crown.displayHeight,
            crown.displayWidth,
            crown.displayHeight,
            `tree-${kind}`,
            treeFrame(s, this.season),
          );
          tree.add(crown);
          if (s.product)
            for (const [dx, dy] of treeProductPositions[kind])
              tree.add(
                this.add
                  .image(dx * treeWidthRatio, dy, "tree-products", kind)
                  .setDisplaySize(kind === "apple" ? 11 : 9, 13),
              );
          this.treeViews.set(s.id, tree);
          scenery.add(tree);
          if (s.pendingConstruction || s.pendingUpgrade || s.pendingDemolition)
            this.drawConstruction(
              { ...s, width: item.width, height: item.height },
              y + 1,
              26,
            );
          continue;
        }
        const distinctFrame = distinctStructures[s.kind];
        const art = buildingArtwork(
          { ...s, width: item.width, height: item.height },
          distinctFrame ?? item.frame,
          distinctFrame !== undefined,
        );
        const top = projectCell(art);
        const front = projectCell({
          row: s.row + item.height - 0.5,
          col: s.col + item.width - 0.5,
        });
        this.buildingOccluders.push({
          ...top,
          y: top.y,
          size: art.size,
          height: art.height,
          front,
        });
        const working = !!(
          s.pendingConstruction ||
          s.pendingUpgrade ||
          s.pendingDemolition
        );
        const stateAtlas = working && distinctFrame === undefined;
        const frame = item.frame;
        this.drawBuildingShadow(
          art,
          distinctFrame !== undefined
            ? "distinct-buildings"
            : stateAtlas
              ? "farm-states"
              : atlas,
          distinctFrame ?? frame,
        );
        const building = this.add
          .image(
            top.x,
            top.y,
            distinctFrame !== undefined
              ? "distinct-buildings"
              : stateAtlas
                ? "farm-states"
                : atlas,
            distinctFrame ?? frame,
          )
          .setOrigin(0, 0)
          .setDisplaySize(art.size, art.height)
          .setAlpha(
            sealed
              ? sealedLook.alpha
              : working && distinctFrame !== undefined
                ? 0.72
                : 1,
          )
          .setDepth(front.y);
        scenery.add(building);
        if (sealed) {
          building.setTint(sealedLook.tint);
          this.drawSeal(
            { ...s, width: item.width, height: item.height },
            art.size,
            front.y,
          );
        }
        if (working && distinctFrame !== undefined)
          this.drawConstruction(
            { ...s, width: item.width, height: item.height },
            front.y + 1,
          );
      } finally {
        remember(`structure:${s.id}`, entityStart);
      }
    }
    for (const service of serviceLocations(
      this.farm,
      serviceOptions(this.policy),
    )) {
      const entityStart = scenery.length;
      try {
        const point = projectCell(service);
        if (publishLayout && service.row < 0)
          targets.push({
            ...service,
            x: point.x,
            y: point.y,
            width: 64,
            height: 32,
          });
        if (!visible(point.x, point.y)) continue;
        if (service.id === "council") {
          marks.council = cellKey(service);
          this.drawWorksite(
            service,
            councilOfficeFrame,
            projectCell({
              row: service.row + service.height - 0.5,
              col: service.col + service.width - 0.5,
            }),
          );
          continue;
        }
        if (service.id === "hive") {
          this.drawHive(service, true, false, this.farm.honeyReady !== false);
          continue;
        }
        if (service.tent) {
          const top = tentBounds(service);
          this.drawSpriteShadow(
            top.x,
            top.y,
            tentWidth,
            tentHeight,
            "starter-tent",
          );
          scenery.add(
            this.add
              .image(top.x, top.y, "starter-tent")
              .setOrigin(0, 0)
              .setDisplaySize(tentWidth, tentHeight)
              .setDepth(top.y + top.height),
          );
          this.buildingOccluders.push({
            ...top,
            size: tentWidth,
            height: tentHeight,
            front: { x: top.x + top.width / 2, y: top.y + top.height },
          });
          continue;
        }
        const art = buildingArtwork(
          service,
          distinctServices[service.id] ?? service.frame,
          service.id !== "home",
        );
        this.drawBuildingShadow(
          art,
          service.id === "home" ? atlas : "distinct-buildings",
          distinctServices[service.id] ?? service.frame,
        );
        const top = projectCell(art);
        const front = projectCell({
          row: service.row + service.height - 0.5,
          col: service.col + service.width - 0.5,
        });
        this.buildingOccluders.push({
          ...top,
          y: top.y,
          size: art.size,
          height: art.height,
          front,
        });
        scenery.add(
          this.add
            .image(
              top.x,
              top.y,
              service.id === "home" ? atlas : "distinct-buildings",
              distinctServices[service.id] ?? service.frame,
            )
            .setOrigin(0, 0)
            .setDisplaySize(art.size, art.height)
            .setDepth(front.y),
        );
      } finally {
        remember(`service:${service.id}:${service.tent}`, entityStart);
      }
    }
    this.groundArt!.finish();
    // Development evidence of entity presentation and crisis marks.
    if (import.meta.env.DEV) {
      const data = this.game.canvas.dataset;
      data.sceneConstruction = String(
        scenery.list.filter((object) => object.name === "construction").length,
      );
      data.sceneWorksites = JSON.stringify(
        scenery.list
          .filter((object) => object instanceof Phaser.GameObjects.Image)
          .filter((image) => Object.hasOwn(worksiteAtlases, image.texture.key))
          .map((image) => `${image.texture.key}:${image.frame.name}`),
      );
      const harvestCues: string[] = [];
      const inspect = (objects: Phaser.GameObjects.GameObject[]) => {
        for (const object of objects) {
          if (object.name.startsWith("harvest-ready:"))
            harvestCues.push(object.name.slice("harvest-ready:".length));
          if (object instanceof Phaser.GameObjects.Container)
            inspect(object.list);
        }
      };
      inspect(scenery.list);
      data.sceneHarvestCues = JSON.stringify(harvestCues.sort());
      data.sceneLabels = String(
        scenery.list.filter(
          (object) => object instanceof Phaser.GameObjects.Text,
        ).length,
      );
      data.sceneShadows = JSON.stringify(
        scenery.list
          .filter((object) => object.name.startsWith("shadow:"))
          .map((object) => object.name.slice(7)),
      );
      data.sceneDebris = JSON.stringify(
        scenery.list
          .filter(
            (object) =>
              object.name.startsWith("debris:") &&
              !this.fadingViews.has(object),
          )
          .map((object) => {
            const image = object as Phaser.GameObjects.Image;
            return {
              id: image.name.slice(7),
              x: image.x,
              y: image.y,
              scale: image.scaleX,
              flip: image.flipX,
              atlas: image.texture.key,
              rect: [
                image.frame.cutX,
                image.frame.cutY,
                image.frame.cutWidth,
                image.frame.cutHeight,
              ],
            };
          }),
      );
      data.sceneDry = String(marks.dry);
      data.sceneWithered = String(marks.withered);
      data.sceneTaken = String(marks.taken);
      data.sceneSealed = String(marks.sealed);
      data.sceneCouncil = marks.council;
    }
    if (publishLayout) this.onLayout?.(targets);
  }
}
