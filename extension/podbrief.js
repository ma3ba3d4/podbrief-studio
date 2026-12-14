(function (root) {
  'use strict';

  function parseTimestampToSeconds(ts) {
    var parts = String(ts || '').trim().split(':').map(Number);
    if (parts.some(function (n) { return !Number.isFinite(n) || n < 0; })) return null;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return null;
  }

  function formatSeconds(sec) {
    var s = Math.max(0, Math.floor(sec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var rem = s % 60;
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return h > 0 ? h + ':' + pad(m) + ':' + pad(rem) : pad(m) + ':' + pad(rem);
  }

  function parseTranscript(rawText) {
    var lines = String(rawText || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var segments = [];
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*[-–]?\s*(.+)$/);
      if (m) {
        var sec = parseTimestampToSeconds(m[1]);
        if (sec !== null) {
          segments.push({ seconds: sec, timestamp: formatSeconds(sec), text: m[2].trim() });
          continue;
        }
      }
      segments.push({ seconds: i * 30, timestamp: formatSeconds(i * 30), text: lines[i] });
    }
    return segments;
  }

  function buildChapters(segments, intervalSeconds) {
    var step = intervalSeconds || 120;
    if (!segments || segments.length === 0) return [];
    var chapters = [];
    var nextMark = 0;
    for (var i = 0; i < segments.length; i++) {
      if (i === 0 || segments[i].seconds >= nextMark) {
        var title = segments[i].text.split(/\s+/).slice(0, 7).join(' ');
        chapters.push({
          timestamp: i === 0 ? '00:00' : segments[i].timestamp,
          title: title.replace(/[.,;:!?]+$/, '')
        });
        nextMark = segments[i].seconds + step;
      }
    }
    return chapters;
  }

  function extractKeyTakeaways(segments, maxItems) {
    var limit = maxItems || 5;
    var scored = [];
    for (var i = 0; i < segments.length; i++) {
      var t = segments[i].text;
      var words = t.split(/\s+/).length;
      var bonus = /\b(key|important|first|second|finally|lesson|tip|summary|result|step)\b/i.test(t) ? 10 : 0;
      scored.push({ text: t, score: Math.min(words, 30) + bonus, index: i });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, limit).sort(function (a, b) { return a.index - b.index; }).map(function (x) { return x.text; });
  }

  function generateShowNotes(rawTranscript, options) {
    var title = (options && options.title) || 'Untitled Episode';
    var segments = parseTranscript(rawTranscript);
    if (segments.length === 0) {
      throw new Error('Transcript is empty');
    }
    var chapters = buildChapters(segments, (options && options.chapterIntervalSec) || 120);
    var takeaways = extractKeyTakeaways(segments, 5);
    var wordCount = segments.reduce(function (acc, s) { return acc + s.text.split(/\s+/).length; }, 0);

    var markdown = [
      '# ' + title,
      '',
      '**Word Count:** ' + wordCount + ' | **Segments:** ' + segments.length,
      '',
      '## Key Takeaways',
      takeaways.map(function (t) { return '- ' + t; }).join('\n'),
      '',
      '## Chapters',
      chapters.map(function (c) { return c.timestamp + ' ' + c.title; }).join('\n')
    ].join('\n');

    return {
      title: title,
      wordCount: wordCount,
      segments: segments,
      chapters: chapters,
      takeaways: takeaways,
      markdown: markdown
    };
  }

  var api = {
    parseTimestampToSeconds: parseTimestampToSeconds,
    formatSeconds: formatSeconds,
    parseTranscript: parseTranscript,
    buildChapters: buildChapters,
    extractKeyTakeaways: extractKeyTakeaways,
    generateShowNotes: generateShowNotes
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PodBriefCore = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
