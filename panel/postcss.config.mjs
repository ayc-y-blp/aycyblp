// `postcss-aire.cjs` va después de Tailwind: multiplica el aire vertical por
// `--aire` (2026-12-07, las filas más bajas). Ver ese archivo.
export default { plugins: { tailwindcss: {}, './postcss-aire.cjs': {}, autoprefixer: {} } };
