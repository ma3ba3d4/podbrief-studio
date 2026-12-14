const assert = require('node:assert/strict');
const { describe, it } = require('node:test');
const {
  parseTimestampToSeconds,
  formatSeconds,
  parseTranscript,
  buildChapters,
  generateShowNotes
} = require('../core/podbrief.js');

describe('PodBriefCore show-notes & chapter engine', () => {
  it('parses and formats timestamps accurately', () => {
    assert.equal(parseTimestampToSeconds('02:30'), 150);
    assert.equal(parseTimestampToSeconds('1:05:10'), 3910);
    assert.equal(formatSeconds(150), '02:30');
    assert.equal(formatSeconds(3910), '1:05:10');
  });

  it('builds YouTube chapters starting at 00:00 and generates Markdown show notes', () => {
    const sample = [
      '00:00 Welcome to episode one',
      '01:10 Key lesson on workflow automation',
      '03:05 Final summary and next steps'
    ].join('\n');
    const segments = parseTranscript(sample);
    const chapters = buildChapters(segments, 120);
    assert.equal(chapters[0].timestamp, '00:00');
    assert.equal(chapters.length, 2);

    const notes = generateShowNotes(sample, { title: 'Ep 1' });
    assert.ok(notes.markdown.includes('# Ep 1'));
    assert.ok(notes.markdown.includes('## Key Takeaways'));
    assert.ok(notes.markdown.includes('## Chapters'));
  });
});
