import StyleDictionary from 'style-dictionary';

const light = new StyleDictionary({
  source: ['tokens/primitives.tokens.json', 'tokens/semantic.light.tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/assets/style/themes/generated/',
      files: [
        {
          destination: 'tokens-light.css',
          format: 'css/variables',
          options: {
            selector: ':root',
            outputReferences: true,
          },
        },
      ],
    },
  },
});

const dark = new StyleDictionary({
  source: ['tokens/primitives.tokens.json', 'tokens/semantic.dark.tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/assets/style/themes/generated/',
      files: [
        {
          destination: 'tokens-dark.css',
          format: 'css/variables',
          filter: (token) => token.path[0] === 'semantic',
          options: {
            selector: 'html.dark, html.dark-theme, html[data-theme="dark"], body.dark',
            outputReferences: true,
          },
        },
      ],
    },
  },
});

await light.buildAllPlatforms();
await dark.buildAllPlatforms();
