// rollup.config.mjs
import terser from '@rollup/plugin-terser';
import { babel } from '@rollup/plugin-babel';

export default [
   {
      input: 'src/main.js',
      output: [
         {
            file: 'dist/secure-code-generator.js',
            format: 'es',
         },
         {
            file: 'dist/index.js',
            format: 'cjs',
         },
      ],
   },
   {
      input: 'src/main.js',
      output: [
         {
            file: 'dist/secure-code-generator.min.js',
            format: 'iife',
            name: 'SecureCodeGenerator',
         },
      ],
      plugins: [
         babel({
            babelHelpers: 'bundled',
            exclude: 'node_modules/**',
            presets: [
               [
                  '@babel/env',
                  {
                     targets: { browsers: ['> 0.25%, not dead'] },
                     useBuiltIns: 'usage',
                     corejs: 3,
                     modules: false,
                     loose: true,
                  },
               ],
            ],
         }),
         terser(),
      ],
   },
];
