# Car Browsing Flow

1. User starts on `/` Hero (`DRIVE YOUR DREAM CAR`), selects New/Used tab, Brand, Year, or Price in `SearchBar`, and clicks `Search Vehicles`.
2. App routes to `/cars` with query parameters applied to `FilterPanel` and `GET /api/cars`.
3. User refines by brand, category, availability, or price ceiling histogram, then clicks `Inspect 3D` on any `CarCard` or saves to Favourites / Compare.
