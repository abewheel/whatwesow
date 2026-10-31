import Phaser from "phaser";
import { isolateAtlas, type gridFrames } from "./atlas-isolation";

/** Clean atlas gutters before the loader uploads the texture to the GPU. */
export class IsolatedImageFile extends Phaser.Loader.FileTypes.ImageFile {
  constructor(
    loader: Phaser.Loader.LoaderPlugin,
    key: string,
    url: string,
    private readonly frames: (
      width: number,
      height: number,
    ) => ReturnType<typeof gridFrames>,
  ) {
    super(loader, key, url);
  }

  override addToCache() {
    const source = this.data as HTMLImageElement;
    this.data = isolateAtlas(source, this.frames(source.width, source.height));
    super.addToCache();
  }
}
