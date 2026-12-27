# AUTOVERSE 3.0 — Asset & 3D Model Manifest

## 1. Active 3D Vehicle Assets (Normalized Draco-Compressed GLBs)

| Vehicle ID / Slug | Model File Path | Source Title | Author | License | Capabilities |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `car-bmw-m5` (`bmw-m5-competition`) | `/models/cars/bmw-m5.glb` | 2018 BMW M5 | Outlaw Games™ | CC-BY-NC-4.0 | Paint, Finish, Wheels, Doors (L/R), Headlights, Interior Cabin, Leather/Trim |
| `car-porsche-911` (`porsche-911-carrera`) | `/models/cars/porsche-911.glb` | (FREE) Porsche 911 Carrera 4S | Karol Miklas / Lionsharp Studios | CC-BY-SA-4.0 | Paint, Finish, Wheels, Headlights, Interior, Leather, Trim. The cabin is adapted from "Porsche 911 GT3" by ChevroletSS, CC-BY-4.0, https://sketchfab.com/3d-models/porsche-911-gt3-78d5c47ab2554c2592b7e499179a0792 (downloaded from Objaverse on Hugging Face; roll cage and harness removed, gauge faces and screen drawn for this site). The combined file is CC-BY-SA-4.0. **Check where this cabin model came from before going public: its part names look like those of a racing game.** |
| `car-audi-rs-etron` (`audi-rs-etron-gt`) | `/models/cars/audi-etron-gt.glb` | Audi e-Tron GT - made with Blender | gbarzu | CC-BY-4.0 | Paint, Finish, Wheels, Headlights, Interior Cabin, Leather/Trim |
| `car-cadillac-escalade` (`cadillac-escalade-v-series`) | `/models/cars/cadillac-escalade.glb` | 2021 Cadillac Escalade | David_Holiday | CC-BY-4.0 | Paint, Finish, Wheels, Headlights, Interior Cabin, Leather/Trim |
| `car-aston-db12` (`aston-martin-db12-volante`) | `/models/cars/aston-db11.glb` | 2017 Aston Martin DB11 [5.2L Twin-Turbo V12] | Hari (Hari31) | CC-BY-4.0 | Paint, Finish, Wheels, Doors (L/R), Headlights, detailed Interior, Leather/Trim. A DB11 coupe standing in for the DB12 Volante. Downloaded from Objaverse on Hugging Face |
| `car-mercedes-cabriolet` (`mercedes-e-class-cabriolet`) | `/models/cars/mercedes-e-class.glb` | Mercedes E Class W212 | Peter_D (better_peter) | CC-BY-4.0 | Paint, Finish, Wheels, Doors (L/R), Headlights, Interior, Leather. An earlier E-Class sedan standing in for the convertible. Downloaded from Objaverse on Hugging Face |

**Homepage film** (`frontend/public/images/film/aston`): 60 pictures of the Aston Martin DB11 model above, by Hari (Hari31), CC-BY-4.0, taken apart and rendered with `D:\Downloads\AUTOVERSE-render\scroll.py`. `scroll-web.py` puts them on the site.

**Rendered pictures** (switched off; see `frontend/src/config/renders.js`) were made from these same models by `D:\Downloads\AUTOVERSE-render`, so the same licenses apply to them. The Mercedes-Benz pictures use "Mercedes E Class W212" by Peter_D (better_peter), CC-BY-4.0, from https://sketchfab.com/3d-models/mercedes-e-class-w212-119c5e10733142b197aa53b86f6aeb04 (downloaded from Objaverse on Hugging Face). **The BMW model is non-commercial (NC): replace it before using the site for business.**

### Pre-owned cars added December 2026

These come from `asset-library/` (kept off GitHub). Parts were renamed, hidden geometry and number plates removed, and the files compressed. The matching pictures in `/images/cars/` were rendered from the same models, so they need the same credit.

| File in `/models/cars/` | Model | Author | License | Source |
| :--- | :--- | :--- | :--- | :--- |
| `mclaren-720s.glb` | Mclaren 720s | Andrew Deltoro | CC-BY-4.0 | https://sketchfab.com/3d-models/ac20678eb5fc451a98de7ae6b42e66c7 |
| `lamborghini-aventador.glb` | Lamborghini Aventador SVJ SDC ( FREE ) | SDC PERFORMANCE™️ | CC-BY-4.0 | https://sketchfab.com/3d-models/784e4656aca649cca55d6b18740a19b2 |
| `porsche-taycan.glb` | 2019 porsche taycan | David_Holiday | CC-BY-4.0 | https://sketchfab.com/3d-models/010308f940c342ae919abc776dac13e9 |
| `land-rover-defender.glb` | 2021 Land Rover Defender 110 | David_Holiday | CC-BY-4.0 | https://sketchfab.com/3d-models/26f042fcf1594890a529bfb41f0fae0d |
| `bmw-x5-m.glb` | 2020 BMW X5 M Competition | David_Holiday | CC-BY-4.0 | https://sketchfab.com/3d-models/9b211d525797457e988c903f67d0b753 |
| `chevrolet-camaro.glb` | Chevrolet Camaro SS 2016 | David_Holiday | CC-BY-4.0 | https://sketchfab.com/3d-models/52a8e833445142eebd6e0cae8b72cfc6 |

All are listed as CC BY 4.0, which allows business use with credit. Some part names suggest that a few may have started as models from video games, so confirm the uploader's rights before launch, or replace them.

All 12 GLB models are loaded via `useGLTF` with local Draco decompression from `/draco/` (`frontend/public/draco/`) and normalized at runtime via Three.js `Box3` floor-snapping (`min.y === 0`).

---

## 2. Missing 3D Model Assets & Required Specifications

In accordance with AUTOVERSE 3.0 quality standards, primitive box/cylinder geometry and misleading cross-model stand-ins are **never** used when a vehicle lacks its authentic 3D asset.

| Vehicle ID / Slug | Current Fallback Behavior | Required Asset File Path | Required Technical Specifications |
| :--- | :--- | :--- | :--- |
| `car-aston-db12` (`aston-martin-db12-volante`) | Verified vehicle-specific studio photography (`/images/cars/aston-db12.jpg`) in Hero & Configurator | `/models/cars/aston-db12.glb` | Legally licensed GLB/glTF 2.0 (Draco-compressed, ≤ 5 MB), real-world meter scale, Y-up, front facing +Z, bottom tires aligned to `y = 0`, separate PBR materials for body paint (`MeshPhysicalMaterial` compatible), forged alloy wheels, brake calipers, glass, tires, LED headlights/taillights, and open-top interior leather/trim. |
| `car-mercedes-cabriolet` (`mercedes-e-class-cabriolet`) | Verified vehicle-specific studio photography (`/images/cars/mercedes-e-cabriolet.jpg`) in Hero & Configurator | `/models/cars/mercedes-e-cabriolet.glb` | Legally licensed GLB/glTF 2.0 (Draco-compressed, ≤ 5 MB), real-world meter scale, Y-up, front facing +Z, bottom tires aligned to `y = 0`, separate PBR materials for body paint, wheels, brake rotors/calipers, open-top cabriolet interior seats/trim, windshield glass, and LED optics. |

---

## 3. Lighting Environments & Decoders

| Asset Path | Purpose | Source / License |
| :--- | :--- | :--- |
| `/hdri/studio_small_09_1k.hdr` | Studio Dark & Golden Hour HDRI reflections | Poly Haven (`studio_small_09`, 1K HDR) — CC0 |
| `/hdri/studio_small_08_1k.hdr` | Carbon Noir & Daylight Atrium HDRI reflections | Poly Haven (`studio_small_08`, 1K HDR) — CC0 |
| `/draco/draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js` | Offline local Draco mesh decompression | Three.js `examples/jsm/libs/draco/gltf` — Apache-2.0 / MIT |

---

## 4. Optimized Photography, Responsive Variants, Brand & Accessory Visuals

All flagship vehicle and showroom photography under `/images/cars/` and `/images/banners/` is provided in three formats (`1376x768` `.avif`, `.webp`, and `.jpg` fallback) plus `768w` responsive mobile/card variants (`-768w.avif` and `-768w.webp`), served declaratively via `<PictureImage>` (`frontend/src/components/PictureImage.jsx`). Original `.jpg` files are preserved at their seeded paths for backend compatibility and legacy browser fallback.

| Primary Asset Path | Responsive WebP & AVIF Variants | Vehicle / Usage |
| :--- | :--- | :--- |
| `/images/cars/bmw-m5.jpg` | `bmw-m5.avif`, `bmw-m5.webp`, `bmw-m5-768w.avif`, `bmw-m5-768w.webp` | `bmw-m5-competition` gallery, collection card, FAQ stack |
| `/images/cars/porsche-911.jpg` | `porsche-911.avif`, `porsche-911.webp`, `porsche-911-768w.avif`, `porsche-911-768w.webp` | `porsche-911-carrera` gallery, collection card, Design in Motion, FAQ stack |
| `/images/cars/audi-rs-etron.jpg` | `audi-rs-etron.avif`, `audi-rs-etron.webp`, `audi-rs-etron-768w.avif`, `audi-rs-etron-768w.webp` | `audi-rs-etron-gt` gallery, collection card, Design in Motion |
| `/images/cars/aston-db12.jpg` | `aston-db12.avif`, `aston-db12.webp`, `aston-db12-768w.avif`, `aston-db12-768w.webp` | `aston-martin-db12-volante` gallery, Hero/Studio photo fallback, Design in Motion, Closing CTA, Register backdrop |
| `/images/cars/mercedes-e-cabriolet.jpg` | `mercedes-e-cabriolet.avif`, `mercedes-e-cabriolet.webp`, `mercedes-e-cabriolet-768w.avif`, `mercedes-e-cabriolet-768w.webp` | `mercedes-e-class-cabriolet` gallery, Hero/Studio photo fallback |
| `/images/cars/cadillac-escalade.jpg` | `cadillac-escalade.avif`, `cadillac-escalade.webp`, `cadillac-escalade-768w.avif`, `cadillac-escalade-768w.webp` | `cadillac-escalade-v-series` gallery, collection card |
| `/images/banners/hero-showroom.jpg` | `hero-showroom.avif`, `hero-showroom.webp`, `hero-showroom-768w.avif`, `hero-showroom-768w.webp` | Section 2 ("More than a car") editorial backdrop & Login backdrop |
| `/images/brands/*.svg` | Vector SVG | Marque logos (`bmw`, `porsche`, `mercedes`, `audi`, `aston-martin`, `cadillac`) |
| `/images/accessories/*.svg` | Vector SVG | Bespoke performance accessory vector illustrations |

---

## 5. Real-World Scenes

360° photographs by Greg Zaal, downloaded from Poly Haven (CC0: free for commercial use, no credit required). Resized for the web; the `.hdr` light maps are softened and the sun is replaced by a real light in `frontend/src/three/Place.jsx`.

| Files in `/places/` | Scene | Source |
| :--- | :--- | :--- |
| `mountain-road.webp`, `-small.webp`, `.hdr` | Mountain road | https://polyhaven.com/a/goegap_road |
| `rooftop.webp`, `-small.webp`, `.hdr` | Rooftop at dusk | https://polyhaven.com/a/rooftop_night |

---

## 6. Engine Sounds

Cut from recordings on Wikimedia Commons, **CC BY 3.0: the credits in the site footer (`SoundCredits.jsx`) must stay.** Each original video was also marked Creative Commons when checked on 2026-12-23. Edits: trimmed, looped, equalized, leveled, noise reduced.

| File in `/sound/cars/` | Recorded car | Author | Used for |
| :--- | :--- | :--- | :--- |
| `bmw.mp3` | BMW M5 (F90) | mjrk.39 - oniks_design | BMW M5 and twin-turbo V8 swap (start and idle) |
| `bmw.mp3` (revs) | BMW M6 Gran Coupe | Alfisti J | The same file's revs |
| `porsche.mp3` | Porsche 991 Carrera S | ThePetrolHeart | Porsche 911 and flat-six swap |
| `aston.mp3` | Aston Martin Vantage (2018) | Calvin MotorSport | Aston Martin DB12 |
| `mercedes.mp3` | Mercedes-AMG E 53 (W213) | FiExhaust | Mercedes E-Class |
| `cadillac.mp3` | Cadillac CTS-V (2005) | Whiep | Cadillac Escalade and supercharged V8 swap |
| `huracan.mp3` | Lamborghini Huracan Performante | Auto-chippen.nl (chiptuning) | V10 swap |
| `aventador.mp3` | Lamborghini Aventador SV | Chester Ng | V12 swap |
