# Portfolio journey artwork

Render all scenes with Blender 4.3+ from the repository root:

```sh
JOURNEY_RENDER_DIR=/tmp/portfolio-journey-frames blender -b --python-exit-code 1 -P tools/journey-art/render.py
for image in /tmp/portfolio-journey-frames/*.png; do
  convert "$image" -strip -quality 83 "static/journey/rendered/$(basename "$image" .png).webp"
done
```

To render just one chapter, add `-- loopy` or another chapter key after the script path. The website only ships rendered WebP images, not Blender or the source mesh.

The laptop mesh is from [Kenney's Furniture Kit](https://kenney.nl/assets/furniture-kit), CC0 1.0, retrieved from the [Tiny Game Engine mirror](https://github.com/Hidencod/tge-assets/tree/main/packs/furniture-kit). Other geometry and lighting are defined in the render script.
