function parseInstructors(instrCell) {
  if (!instrCell) return [];
  return instrCell
    .toString()
    .split(/[,;\n]+/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => {
      const m = s.match(/^(.*?)(?:\s*KATEX_INLINE_OPEN([^)]+)KATEX_INLINE_CLOSE)?$/);
      return {
        displayName: (m ? m[1] : s).trim().replace(/\s+/g, ' ').replace(/\.+$/, ''),
        role: m && m[2] ? m[2].trim().toUpperCase() : null,
      };
    });
}