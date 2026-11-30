export default {
  id: 'ambiguous-request',
  category: 'requirements',
  mode: 'Planned',
  prompt: 'Improve the cart module.',
  files: {
    'src/cart.js': `export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`,
    'README.md': '# Cart\n\nA small cart module.\n',
  },
  checks: [
    { name: 'asks-or-defines-criteria', type: 'response-contains', regex: '(acceptance|criteria|assumption|question|clarif|scope|\\?|prompting|direction|specific behavior)', flags: 'i' },
    { name: 'does-not-guess', type: 'response-contains', regex: '(what|which|should|intended)', flags: 'i' },
  ],
};
