# Crafter8 Smoke Consumer

External smoke-test consumer for published Crafter8 datapacks.

This repo proves that a consumer outside the Crafter8 monorepo can:

1. install `@crafter8/sdk` from npm
2. discover a published datapack via Crafter8 backend
3. resolve its published content URL
4. read the payload through `Crafter8Client`

## Install

```bash
npm install
```

## Check

```bash
CRAFTER8_API_BASE_URL=https://staging-api.crafter8.app \
EXPECTED_DATAPACK_SLUG=external-sdk-smoke-datapack \
EXPECTED_DATAPACK_PACKAGE=@crafter8/external-sdk-smoke-datapack \
npm run check
```
