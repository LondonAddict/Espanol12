/**
 * "Phrase Practice" drill, shared by Clase 11's two Part 2 sections
 * (Part 2A "Answer or react" and Part 2B "Start the conversation"). Mounts
 * into `container` from `exerciseData.items`, an array of items shaped
 * however the section needs:
 *   { promptEs?, promptAudio?, promptEn?, hintEn?, answerEs, answerAudio?,
 *     replyEs?, replyAudio?, note? }
 * The prompt is always visible: either a Spanish line (with a 🔊 play
 * button, for 2A) or a plain English task (for 2B, nothing to play since
 * the student produces the Spanish themselves). `hintEn`, if present, shows
 * under the prompt. Everything else is hidden behind a single "Show
 * answer" button: `answerEs` (with its own 🔊 button), and - if present -
 * `replyEs` underneath, smaller, labelled "They answer:". `note` overrides
 * the section's default note (exerciseData.defaultNote) for that one item,
 * e.g. the two open "Me llamo…"/"Soy…" items. No scoring, pure practice.
 * Shuffled on every mount (shuffleCopy from drill-helpers.js); the jump row
 * lets a student skip straight to a specific item.
 */
function mountPhrasePractice(container, exerciseData) {
  const items = shuffleCopy((exerciseData && exerciseData.items) || []);
  const defaultNote = (exerciseData && exerciseData.defaultNote) || '';
  if (!items.length) {
    container.innerHTML = '<p>No practice items available yet.</p>';
    return;
  }

  let index = 0;

  function renderItem() {
    const item = items[index];
    const note = item.note || defaultNote;

    const promptHtml = item.promptEs
      ? `<div class="price-prompt">
          <p class="price-words">${escapeHtmlListen(item.promptEs)}</p>
          <button class="secondary" id="pp-play-prompt">🔊 Listen</button>
        </div>`
      : `<p class="pp-task">${escapeHtmlListen(item.promptEn || '')}</p>`;

    const hintHtml = item.hintEn ? `<p class="pp-hint">${escapeHtmlListen(item.hintEn)}</p>` : '';

    container.innerHTML = `
      <p class="quiz-progress">Item ${index + 1} / ${items.length}</p>
      ${renderJumpRow(items.length, index)}
      ${promptHtml}
      ${hintHtml}
      <div class="price-answer-row">
        <button class="secondary" id="pp-reveal">Show answer</button>
      </div>
      ${note ? `<p class="pp-note">${escapeHtmlListen(note)}</p>` : ''}
      <div class="price-feedback" id="pp-answer" hidden></div>
      <button id="pp-next" class="secondary">${index === items.length - 1 ? 'See Results' : 'Next →'}</button>
    `;

    wireJumpRow(container, (i) => {
      index = i;
      renderItem();
    });

    const playPromptBtn = container.querySelector('#pp-play-prompt');
    if (playPromptBtn) {
      playPromptBtn.addEventListener('click', () =>
        playClip({ es: item.promptEs, audio: item.promptAudio })
      );
    }

    const revealBtn = container.querySelector('#pp-reveal');
    const answerEl = container.querySelector('#pp-answer');
    const nextBtn = container.querySelector('#pp-next');

    revealBtn.addEventListener('click', () => {
      answerEl.hidden = false;
      answerEl.className = 'price-feedback correct';
      let html = `<p class="price-words">${escapeHtmlListen(item.answerEs)}</p><button class="secondary" id="pp-play-answer">🔊 Listen</button>`;
      if (item.replyEs) {
        html += `<div class="pp-reply">They answer: <span class="price-words">${escapeHtmlListen(item.replyEs)}</span> <button class="secondary" id="pp-play-reply">🔊 Listen</button></div>`;
      }
      answerEl.innerHTML = html;
      container.querySelector('#pp-play-answer').addEventListener('click', () =>
        playClip({ es: item.answerEs, audio: item.answerAudio })
      );
      const replyBtn = container.querySelector('#pp-play-reply');
      if (replyBtn) {
        replyBtn.addEventListener('click', () => playClip({ es: item.replyEs, audio: item.replyAudio }));
      }
      revealBtn.disabled = true;
    });

    nextBtn.addEventListener('click', () => {
      if (index < items.length - 1) {
        index += 1;
        renderItem();
      } else {
        renderResults();
      }
    });
  }

  function renderResults() {
    container.innerHTML = `
      <div class="quiz-result">You've gone through all ${items.length} items.</div>
      <button id="pp-retake" class="secondary">Start Again</button>
    `;
    container.querySelector('#pp-retake').addEventListener('click', () => {
      index = 0;
      renderItem();
    });
  }

  renderItem();
}
