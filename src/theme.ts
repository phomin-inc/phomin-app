// Every colour and font in one place. Change a value here and the whole app follows.
export const color = {
  deep: '#0d3426',
  stage: '#123f30',
  slot: '#07211a',
  leaf: '#a9e3a4',
  mist: '#eef7ec',
  pink: '#ff8fae',
  run: '#ff8a1f',
  ink: '#10291f',
  soft: '#567065',
  bone: '#e3eee1',
  white: '#ffffff',
};

export const font = {
  regular: 'Gabarito_400Regular',
  semi: 'Gabarito_600SemiBold',
  bold: 'Gabarito_700Bold',
  heavy: 'Gabarito_800ExtraBold',
};

export const money = (n: number) => `$${n.toFixed(2)}`;
