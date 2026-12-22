// Understands one line of assembly: splits it into coloured tokens, and looks up its cost.
(function () {
  const C64 = (window.C64 = window.C64 || {});
  const BRANCH_MODE = 'Relative';

  // Returns [{ type, text }]. Joining every text gives back the original line.
  function tokenise(line) {
    const pattern = /(\/\/.*|;.*)|([A-Za-z_]\w*:)|(#?\$[0-9A-Fa-f]+|#?%[01]+|#?\d+)|([A-Za-z_]\w*)|(\s+|.)/g;
    const tokens = [];
    let seenMnemonic = false;
    for (const [text, comment, label, number, word] of line.matchAll(pattern)) {
      let type = 'plain';
      if (comment) type = 'comment';
      else if (label) type = 'label';
      else if (number) type = number.startsWith('#') ? 'value' : 'address';
      else if (word) {
        type = seenMnemonic ? 'label' : 'mnemonic';
        seenMnemonic = true;
      }
      tokens.push({ type, text });
    }
    return tokens;
  }

  // Returns the matching entry from an instruction's "forms", or null for labels and blank lines.
  function findForm(line) {
    const tokens = tokenise(line).filter((t) => t.type !== 'comment' && t.text.trim());
    const at = tokens.findIndex((t) => t.type === 'mnemonic');
    if (at < 0) return null;
    const instruction = C64.instructions.find((i) => i.title === tokens[at].text.toUpperCase());
    if (!instruction) return null;
    const operand = tokens.slice(at + 1).map((t) => t.text).join('');
    const has = (mode) => instruction.forms.find((f) => f.mode === mode) || null;
    if (!operand) return has('Implied');
    if (operand.startsWith('#')) return has('Immediate');
    if (/^\$[0-9a-f]{1,2}$/i.test(operand)) return has('Zero page');
    if (/^(\$[0-9a-f]{3,4}|[a-z_]\w*)$/i.test(operand)) return has(BRANCH_MODE) || has('Absolute');
    return null;
  }

  C64.asm = { tokenise, findForm };
})();
