# Third-Party Licenses

`design-system.vue` is distributed under the [MIT License](./LICENSE). It bundles or depends on the following third-party assets and open-source software:

## Bundled Assets

- **Roboto Font Family** (`src/fonts/`)
  - License: [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)
  - Source: Google Fonts / Roboto (`googlefonts/roboto`)

## Runtime & Ecosystem Dependencies

Key dependencies and their licenses (please refer to each package's `LICENSE` file in `node_modules` for the authoritative text):

| Package                   | License          | Role                                        |
| ------------------------- | ---------------- | ------------------------------------------- |
| `vue`                     | MIT              | Core UI framework                           |
| `vue-i18n`                | MIT              | Internationalization                        |
| `vue-router`              | MIT              | Routing support for demo & navigation links |
| `echarts` / `vue-echarts` | Apache-2.0 / MIT | Data visualization charts                   |
| `dayjs`                   | MIT              | Date parsing & formatting                   |
| `@codemirror/*`           | MIT              | Code editor (`UCodeEditor`)                 |

> Note: Keep this file updated whenever dependencies or bundled assets are added, removed, or replaced.
