// Welcher Browser die Oberflächentests fährt: BROWSER=chromium (Vorgabe), firefox oder webkit (die Technik hinter Safari).
const name = process.env.BROWSER || 'chromium';
if (!['chromium', 'firefox', 'webkit'].includes(name)) throw new Error('BROWSER kennt nur chromium, firefox und webkit, nicht "' + name + '"');
const typ = require('playwright')[name];
module.exports = { typ, name, start: (o) => typ.launch(o) };
