export const miniTests = ['test-maturité', 'vrai-faux', 'exposition', 'reflexes-cyber', 'hameconnage'] as const;

export type MiniTest = (typeof miniTests)[number];
