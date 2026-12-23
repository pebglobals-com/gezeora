export type SectionImage =
  | {
      kind: 'smartImage'
      imageKey: string
      alt: string
      sizes: string
    }
  | {
      kind: 'localImage'
      src: string
      width: number
      height: number
      alt: string
    }

export const sectionVisuals = {
  whatWeDo: {
    baking: {
      kind: 'smartImage',
      imageKey: 'hero/big-dad-dboss-bread-display',
      alt: 'Display of Big Dad and D-Boss bread packs',
      sizes: '64px',
    },
    trading: {
      kind: 'smartImage',
      imageKey: 'rice-depot-warri/warehouse/warehouse-towering-aisle',
      alt: 'Rice bags stacked inside the Gezeora Warri rice depot',
      sizes: '64px',
    },
  } satisfies Record<'baking' | 'trading', SectionImage>,
  businessCards: {
    categoryReplacement: 'dot',
  },
  missionVision: {
    replacement: 'accent-bar',
    accentBarClassName: 'block h-0.5 w-10 bg-accent',
  },
  values: {
    replacement: 'numbered-top-border',
    borderClassName: 'border-t border-t-accent',
    numberedLabels: ['01', '02', '03', '04', '05'],
  },
  whyGezeora: {
    replacement: 'accent-bar',
    accentBarClassName: 'block h-0.5 w-10 bg-accent',
  },
  locations: {
    warriOfficePhotoIndex: 0,
    warriAlt: 'Gezeora office exterior in Warri',
  },
} as const
