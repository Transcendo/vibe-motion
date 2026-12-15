export const SKELETON = {
  duration: 12,
  keyframes: [0.8, 3.0, 5.6, 8.2, 10.4, 11.6],
  seed: 20261215,
  particleCount: 1400,
  tag: 'TRUE-COMPUTE LAB · ODE INTEGRATION',
  title: 'How Reverse Diffusion Sculpts Signal From Noise',
  captions: [
    [0.0, 2.6, 'Step 0: Sample isotropic Gaussian prior z(1) ~ N(0, I)'],
    [2.6, 6.4, 'Integrate probability-flow velocity field dz/dt = v(z, t)'],
    [6.4, 9.6, 'Particles collapse onto the low-dimensional target manifold'],
    [9.6, 12.1, 'Deterministic math — every frame computed live at seek(t)']
  ]
};
