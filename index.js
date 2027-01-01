import { readFileSync } from 'node:fs';

const policy = readFileSync(new URL('./planning.md', import.meta.url), 'utf8').trim();

export function apply(ctx) {
  // Extend only the native planner, not worker guidance or unrelated presets.
  ctx.on('system-prompt/assemble', async (_assembly, _context, next) => {
    const result = await next();
    const section = result.sections.find(item => item.name === 'timeline:planning');
    if (section && !section.retire && !section.complete &&
        section.text.startsWith('## Task planning with Timeline') && !section.text.includes(policy)) {
      section.text += `\n\n${policy}`;
    }
    return result;
  });
}
