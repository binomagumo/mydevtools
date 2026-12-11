self.onmessage = ({ data }) => {
  try {
    const { pattern, flags, input, replacement, showReplacement } = data;
    const expression = new RegExp(pattern, flags);
    const matches = [];
    let match;

    while ((match = expression.exec(input)) !== null && matches.length < 200) {
      matches.push({
        index: match.index,
        value: match[0],
        captures: match.slice(1),
        groups: match.groups ?? {},
      });
      if (!expression.global) break;
      if (match[0] === "") {
        expression.lastIndex += expression.unicode && input.codePointAt(expression.lastIndex) > 0xffff ? 2 : 1;
      }
    }

    self.postMessage({
      matches,
      truncated: matches.length === 200,
      replacement: showReplacement ? input.replace(new RegExp(pattern, flags), replacement) : null,
    });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "Invalid regular expression." });
  }
};
