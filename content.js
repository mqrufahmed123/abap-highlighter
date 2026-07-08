// ABAP Syntax Highlighter for SAP ITS WebGUI
// Overlays a highlighted <pre> behind the editor's <textarea> and keeps
// it in sync with content, scroll position, and font metrics.

(function () {
  const KEYWORDS = [
    'REPORT','DATA','CONSTANTS','TYPE','TYPES','VALUE','WHILE','ENDWHILE',
    'IF','ELSE','ELSEIF','ENDIF','CALL','FUNCTION','EXPORTING','IMPORTING',
    'CHANGING','TABLES','WRITE','PERFORM','FORM','ENDFORM','LOOP','ENDLOOP',
    'SELECT','FROM','WHERE','INTO','TABLE','CLASS','ENDCLASS','METHOD',
    'ENDMETHOD','METHODS','PUBLIC','PRIVATE','PROTECTED','SECTION',
    'DEFINITION','IMPLEMENTATION','CASE','ENDCASE','WHEN','OTHERS','USING',
    'RETURN','RETURNING','EXIT','CONTINUE','CHECK','MOVE','CLEAR','APPEND',
    'DELETE','MODIFY','INSERT','SORT','READ','TRY','CATCH','ENDTRY','RAISE',
    'MESSAGE','TYPE-POOLS','INCLUDE','START-OF-SELECTION','END-OF-SELECTION',
    'PARAMETERS','SELECT-OPTIONS','REPORT','FIELD-SYMBOLS','ASSIGN',
    'CONCATENATE','SPLIT','CONDENSE','TRANSLATE','SHIFT','REPLACE',
    'AND','OR','NOT','EQ','NE','LT','GT','LE','GE','IS','INITIAL','BOUND',
    'ABAP_TRUE','ABAP_FALSE','ABAP_BOOL','CONSTANT','REF','TO','NEW','ADD',
    'SUBTRACT','MULTIPLY','DIVIDE'
  ];
  const KW_RE = new RegExp('\\b(' + KEYWORDS.join('|') + ')\\b', 'gi');

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlight(text) {
    const lines = text.split('\n');
    return lines.map(highlightLine).join('\n');
  }

  function highlightLine(line) {
    // Full-line comment (ABAP: line starting with *)
    if (/^\s*\*/.test(line)) {
      return '<span class="abap-cmt">' + escapeHtml(line) + '</span>';
    }

    let out = '';
    let i = 0;
    while (i < line.length) {
      const ch = line[i];

      // Inline comment starting with "
      if (ch === '"') {
        out += '<span class="abap-cmt">' + escapeHtml(line.slice(i)) + '</span>';
        break;
      }

      // String literal '...'
      if (ch === "'") {
        let j = i + 1;
        while (j < line.length && line[j] !== "'") j++;
        const str = line.slice(i, Math.min(j + 1, line.length));
        out += '<span class="abap-str">' + escapeHtml(str) + '</span>';
        i = j + 1;
        continue;
      }

      // Word (identifier / keyword / number)
      const rest = line.slice(i);
      const wordMatch = rest.match(/^[A-Za-z_][A-Za-z0-9_-]*/);
      if (wordMatch) {
        const word = wordMatch[0];
        if (new RegExp('^(' + KEYWORDS.join('|') + ')$', 'i').test(word)) {
          out += '<span class="abap-kw">' + escapeHtml(word) + '</span>';
        } else {
          out += escapeHtml(word);
        }
        i += word.length;
        continue;
      }

      const numMatch = rest.match(/^\d+(\.\d+)?/);
      if (numMatch) {
        out += '<span class="abap-num">' + escapeHtml(numMatch[0]) + '</span>';
        i += numMatch[0].length;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function isAbapTextarea(ta) {
    if (ta.dataset.abapHlBound) return false;
    // Heuristic: reasonably sized multi-line textarea. SAP ITS WebGUI
    // names editor controls unpredictably, so we don't rely on id/name.
    const rows = ta.rows || 0;
    return rows >= 5 || ta.value.length > 60;
  }

  function wrap(ta) {
    ta.dataset.abapHlBound = '1';

    const wrapper = document.createElement('div');
    wrapper.className = 'abap-hl-wrapper';
    ta.parentNode.insertBefore(wrapper, ta);
    wrapper.appendChild(ta);

    const layer = document.createElement('pre');
    layer.className = 'abap-hl-layer';
    wrapper.insertBefore(layer, ta);

    function syncStyle() {
      const cs = window.getComputedStyle(ta);
      ['fontFamily', 'fontSize', 'lineHeight', 'padding', 'border',
       'letterSpacing', 'boxSizing'].forEach(prop => {
        layer.style[prop] = cs[prop];
      });
      layer.style.width = ta.offsetWidth + 'px';
      layer.style.height = ta.offsetHeight + 'px';
      wrapper.style.width = ta.offsetWidth + 'px';
      wrapper.style.height = ta.offsetHeight + 'px';
    }

    function render() {
      layer.innerHTML = highlight(ta.value) + '\n';
      layer.scrollTop = ta.scrollTop;
      layer.scrollLeft = ta.scrollLeft;
    }

    ta.classList.add('abap-hl-source');
    syncStyle();
    render();

    ta.addEventListener('input', render);
    ta.addEventListener('scroll', () => {
      layer.scrollTop = ta.scrollTop;
      layer.scrollLeft = ta.scrollLeft;
    });
    window.addEventListener('resize', syncStyle);
  }

  function scan() {
    document.querySelectorAll('textarea').forEach(ta => {
      if (isAbapTextarea(ta)) wrap(ta);
    });
  }

  scan();
  const observer = new MutationObserver(() => scan());
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
