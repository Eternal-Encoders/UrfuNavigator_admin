# Design tokens

shadcn (radix-vega) owns the token names. Uninav colors are the values of those tokens in `:root` inside `src/app/index.css`. Tailwind utilities such as `bg-primary` read them through `@theme inline`. The same hex values are listed in `src/shared/lib/design-tokens.ts`.

| Token | Value |
| --- | --- |
| background | `#eff1f5` |
| foreground | `#1a1d24` |
| card | `#ffffff` |
| border | `#e4e7ec` |
| primary | `#2d3e5e` |
| brand | `#5ce07a` |
| muted | `#f4f5f7` |
| muted foreground | `#8b95a5` |
| success | `#22a06b` |
| destructive | `#e05252` |
| warning | `#d97706` |
| radius | 6 / 8 / 12 / 16 px |
| font | Inter |

The floor canvas theme passed to the package is `light`, so room colors come from each schema’s `whiteColorTheme`.
